import { readFileSync } from "node:fs";
import readline from "readline-sync";
import { Scanner } from "./Scanner";
import { Token } from "./Token";

export class Lox {
    static hadError: boolean = false;

    static main(): void {
        if (process.argv.length > 3) {
            // More than 1 arguments
            console.log("Usage: Lox.ts [script]");
        } else if (process.argv.length == 3) {
            // 1 argument
            this.runFile(process.argv[2]);
        } else {
            // No arguments
            this.runPrompt();
        }
    }

    private static runFile(path: string): void {
        const bytes: Buffer = readFileSync(path);
        this.run(bytes.toString());
        if (this.hadError) process.exit(65);
    }

    private static runPrompt(): void {
        for (; ;) {
            const line = readline.question('> ');
            this.run(line);
            this.hadError = false;
        }
    }

    private static run(source: string): void {
        const scanner: Scanner = new Scanner(source);
        const tokens: Array<Token> = scanner.scanTokens();

        for (let token of tokens) {
            console.log(token);
        }
    }

    static error(line: number, message: string) {
        this.report(line, "", message);
    }

    private static report(line: number, where: string, message: string) {
        console.error(`[line ${line}] Error${where}: ${message}`)
        this.hadError = true;
    }
}

Lox.main();