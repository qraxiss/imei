import { completeImei, isValidImei, parseImei, prettyImei } from "./imei.js";

const USAGE = `Usage: imei <command> <value>

Commands:
  check <imei>        validate a 15-digit IMEI (Luhn)
  parse <imei>        print TAC / serial / check digit / software version
  checkdigit <14dig>  compute the check digit for a 14-digit payload

Examples:
  imei check 490154203237518      # synthetic test value, Luhn-valid
  imei parse 490154203237518
  imei checkdigit 49015420323751
`;

function main(argv: string[]): number {
  const [command, arg] = argv;
  if (!command || command === "-h" || command === "--help") {
    process.stdout.write(USAGE);
    return 0;
  }
  if (!arg) {
    process.stderr.write(`missing value for "${command}"\n\n${USAGE}`);
    return 2;
  }

  switch (command) {
    case "check": {
      const ok = isValidImei(arg);
      process.stdout.write(ok ? "valid\n" : "invalid\n");
      return ok ? 0 : 1;
    }
    case "checkdigit":
    case "complete": {
      process.stdout.write(`${completeImei(arg)}\n`);
      return 0;
    }
    case "parse": {
      const parsed = parseImei(arg);
      process.stdout.write(
        [
          `kind:             ${parsed.kind}`,
          `value:            ${prettyImei(parsed)}`,
          `tac:              ${parsed.tac}`,
          `reporting body:   ${parsed.reportingBody}`,
          `serial:           ${parsed.serial}`,
          parsed.checkDigit !== undefined
            ? `check digit:      ${parsed.checkDigit}`
            : `software version: ${parsed.softwareVersion}`,
          `valid:            ${parsed.valid}`,
        ].join("\n") + "\n",
      );
      return parsed.valid ? 0 : 1;
    }
    default:
      process.stderr.write(`unknown command "${command}"\n\n${USAGE}`);
      return 2;
  }
}

process.exitCode = main(process.argv.slice(2));
