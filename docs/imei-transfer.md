# Transferring an IMEI to another device

Technical notes for research: where a handset stores its IMEI, what has to be
rewritten to move it to a different handset, and why the same procedure does
not apply across vendors.

> In scope: understanding the mechanism (firmware, NVRAM/EFS, provisioning
> tools). Nothing here is a turnkey unlock service — the exact steps are
> firmware- and model-specific.

## 1. What "transfer" actually means

An IMEI is not a file you copy. The 15-digit value (see
[`src/imei.ts`](../src/imei.ts)) is one entry among many in the modem's
non-volatile storage, and that storage is *per device*:

- **Calibration and RF data** live next to the IMEI and are unique to that
  unit's radio. Copying a whole partition wholesale from donor to target
  transplants calibration data too — usually the reason a "transfer" ends in a
  no-signal state.
- **Provisioning signatures** (secure boot, TEE, vendor keyboxes) may be bound
  to the original IMEI. Some vendors re-assert the stored value at boot from a
  signed blob and silently revert a raw edit.

So the realistic operation is: read the 15-digit value from the source, then
**write that single NV entry into the target**, leaving the target's
calibration intact, and recompute whatever checksum the storage format uses.

Prerequisites, all of them:

1. A **Luhn-valid** 15-digit source value (only the first 14 digits are data;
   the 15th is derived). `imei check` verifies this before you flash anything.
2. Write access to the target's NV storage — unlocked bootloader + root, or the
   vendor's own provisioning tool over a serial/AT/diag interface.
3. A backup of the target's original NV partitions first. Always.

## 2. Where the IMEI lives, by platform

Exact paths vary by SoC and Android version; the owners are stable.

### MediaTek (MTK)

- Storage: the `nvdata` / `nvram` partition. On a booted rooted device the live
  copy is exposed under `/data/nvram/APCFG/APRDEB/` — `MP0B_001` for SIM 1, and
  a second entry for SIM 2 on dual-SIM units.
- Format: the 15 digits packed as **BCD** (two digits per byte, 15 bytes total),
  followed by a **4-byte little-endian checksum** over those bytes. Writing the
  digits without fixing the checksum leaves the modem reading a zeroed IMEI —
  the classic "null IMEI" after a bad flash.
- Interfaces: an AT command on the modem serial port
  (`AT+EGMR=1,7,"<imei>"` to write, `AT+EGMR=0,7` to read; SIM 2 uses a second
  index) — reachable from MTK Engineering Mode or a serial terminal. Also
  SP Flash Tool / Maui META / SN Write Tool over BROM/preloader, or a direct
  `dd` on the partition with root.
- Note: `seccfg` and the bootloader lock state gate whether the modem accepts a
  rewritten NV entry.

### Qualcomm

- Storage: the `modemst1` / `modemst2` partitions (mirrored EFS), with `fsg` /
  `fsc` holding golden/backup copies and `persist` holding related radio data.
  The IMEI specifically is an NV item (item 550, `NV_UE_IMEI_I`) inside EFS.
- Interfaces: a diag port + QPST/EFS Explorer or QXDM to edit the NV item, a
  QCN backup/restore via QPST Software Download, or root + `dd` on the
  partitions. Editing one of the two mirrors without the other leaves them
  inconsistent.
- Newer devices: the modem image is signed and `modemst` writes are refused on a
  locked bootloader; EDL/firehose flashing only works where the OEM allows it.

### Unisoc / Spreadtrum

- Storage: `fixnv1` / `fixnv2` (and `miscdata` on some models).
- Interfaces: ResearchDownload / SPD upgrade tool, or the vendor AT command.
  Same idea: a single NV record plus a format checksum.

### iOS

- The IMEI is provisioned in the baseband alongside signed calibration data, and
  from A12 onward the whole path is covered by the secure boot chain. There is
  no post-factory write path on modern hardware; older (pre-A7) iPhones are the
  only ones where a NOR dump + external programmer is the documented research
  route.

### Samsung

- `/efs` holds `imei/mps_code.dat` plus a `keystring` that binds the modem
  certificate to the device. Rewriting `mps_code.dat` without touching the rest
  generally yields a device that boots with no radio — the keystring is the
  gate, and it is not freely regenerated.

## 3. Procedure outline

1. **Read the source.** `*#06#` on the source handset, or read the NV entry.
   Sanity-check it:
   ```bash
   npm run imei -- check 490154203237518   # 490154203237518 is a synthetic test value
   ```
   If it fails Luhn, one of the digits you read is wrong — do not proceed.
2. **Back up the target's NV partitions** before any write (`dd if=/dev/block/by-name/<part> of=/path/backup-<part>.img`), or export a QCN / NVRAM backup in the vendor tool.
3. **Write the single NV entry** through whichever interface the platform
   exposes (AT command, NV-item editor, or direct partition write with the
   format checksum recomputed).
4. **Reboot and verify.** Check `*#06#`, and read back the NV entry to confirm
   the value is what you wrote rather than a reverted/garbage value. Compare
   against the source digit for digit.

Target-side IMEI2 (dual-SIM) is a separate entry with its own value — it is not
derived from IMEI1, so it needs its own read/write pair.

## 4. Failure modes worth knowing before you start

- **Null IMEI**: checksum not recomputed, or the entry was invalidated. On MTK,
  the modem falls back to a placeholder; on Qualcomm the NV item is marked
  invalid and reads back zeros.
- **No service / no LTE**: a `.nvm`/EFS write that clobbered calibration or the
  keystring-adjacent data. Restore the backup; re-deriving calibration is not
  possible from the donor.
- **Value reverts after reboot**: the vendor re-provisions from a signed blob at
  boot. Search the model's boot sequence for the provisioning step before
  assuming the write failed.
- **Duplicate on the network**: two handsets presenting the same IMEI to the
  same PLMN is exactly the situation the GSMA device database exists to flag;
  expect both to lose service and don't be surprised by it.
- **VoLTE / IMS / OTA**: some carriers bind the IMSI to an IMEI in provisioning
  records; a changed IMEI can break VoLTE even while plain registration works.

## 5. Related tooling in this repo

- `src/imei.ts` — parse/validate/derive the check digit (Luhn, 3GPP TS 23.003).
- `npm run imei -- parse <imei>` — TAC, reporting body, serial, check digit, or
  the software version for a 16-digit IMEISV.
- `npm run imei -- checkdigit <14 digits>` — derive the 15th digit for a value
  you are about to write.
