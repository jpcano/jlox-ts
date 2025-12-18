import { Token } from "./Token";
import { TokenType as TT } from "./TokenType";
import { Lox } from "./Lox";

export class Scanner {
    private source: string;
    private tokens: Array<Token> = [];
    private start: number = 0;
    private current: number = 0;
    private line: number = 1;

    private static keywords: { [key: string]: TT } = {
        "and": TT.AND,
        "class": TT.CLASS,
        "else": TT.ELSE,
        "false": TT.FALSE,
        "for": TT.FOR,
        "fun": TT.FUN,
        "if": TT.IF,
        "nil": TT.NIL,
        "or": TT.OR,
        "print": TT.PRINT,
        "return": TT.RETURN,
        "super": TT.SUPER,
        "this": TT.THIS,
        "true": TT.TRUE,
        "var": TT.VAR,
        "while": TT.WHILE
    };

    constructor(source: string) {
        this.source = source;
    }

    scanTokens(): Array<Token> {
        while (!this.isAtEnd()) {
            this.start = this.current;
            this.scanToken();
        }
        this.tokens.push(new Token(TT.EOF, "", null, this.line));
        return this.tokens;
    }

    private isAtEnd(): boolean {
        return this.current >= this.source.length;
    }

    private scanToken(): void {
        const c: string = this.advance();
        switch (c) {
            case '(': this.addToken(TT.LEFT_PAREN); break;
            case ')': this.addToken(TT.RIGHT_PAREN); break;
            case '{': this.addToken(TT.LEFT_BRACE); break;
            case '}': this.addToken(TT.RIGHT_BRACE); break;
            case ',': this.addToken(TT.COMMA); break;
            case '.': this.addToken(TT.DOT); break;
            case '-': this.addToken(TT.MINUS); break;
            case '+': this.addToken(TT.PLUS); break;
            case ';': this.addToken(TT.SEMICOLON); break;
            case '*': this.addToken(TT.STAR); break;

            case '!': this.addToken(this.match('=') ? TT.BANG_EQUAL : TT.BANG); break;
            case '=': this.addToken(this.match('=') ? TT.EQUAL_EQUAL : TT.EQUAL); break;
            case '<': this.addToken(this.match('=') ? TT.LESS_EQUAL : TT.LESS); break;
            case '>': this.addToken(this.match('=') ? TT.GREATER_EQUAL : TT.GREATER); break;

            case '/':
                if (this.match('/')) {
                    // A comment goes until the end of the line.
                    while (this.peek() != '\n' && !this.isAtEnd()) this.advance();
                } else {
                    this.addToken(TT.SLASH);
                }
                break;

            case ' ':
            case '\r':
            case '\t':
                // Ignore whitespace.
                break;
            case '\n':
                this.line++;
                break;

            case '"': this.string(); break;

            default:
                if (this.isDigit(c)) {
                    this.number();
                } else if (this.isAlpha(c)) {
                    this.identifier();
                } else {
                    Lox.error(this.line, "Unexpected character.");
                }
                break;
        }
    }

    private advance(): string {
        return this.source[this.current++];
    }

    private addToken(type: TT, literal?: Object): void {
        if (literal == undefined && literal != null) {
            this.addToken(type, null);
        }
        else {
            const text: string = this.source.substring(this.start, this.current);
            this.tokens.push(new Token(type, text, literal, this.line));
        }
    }

    private match(expected: string): boolean {
        if (this.isAtEnd()) return false;
        if (this.source[this.current] != expected) return false

        this.current++;
        return true;
    }

    private peek(): string {
        if (this.isAtEnd()) return '\0';
        return this.source[this.current];
    }

    private string(): void {
        while (this.peek() != '"' && !this.isAtEnd()) {
            if (this.peek() == '\n') this.line++;
            this.advance();
        }

        if (this.isAtEnd()) {
            Lox.error(this.line, "Unterminated string.");
            return;
        }

        // The closing ".
        this.advance();

        // Trim the surrounding quotes.
        const value: string = this.source.substring(this.start + 1, this.current - 1);
        this.addToken(TT.STRING, value);
    }

    private isDigit(c: string): boolean {
        return c >= '0' && c <= '9';
    }

    private number(): void {
        while (this.isDigit(this.peek())) this.advance();

        // Look for a fractional part.
        if (this.peek() == '.' && this.isDigit(this.peekNext())) {
            // Consume the "."
            this.advance();

            while (this.isDigit(this.peek())) this.advance();
        }

        this.addToken(TT.NUMBER,
            Number(this.source.substring(this.start, this.current)));
    }

    private peekNext(): string {
        if (this.current + 1 >= this.source.length) return '\0';
        return this.source[this.current + 1];
    }

    private identifier(): void {
        while (this.isAlphaNumeric(this.peek())) this.advance();

        const text: string = this.source.substring(this.start, this.current);
        if (text in Scanner.keywords)
            this.addToken(Scanner.keywords[text]);
        else
            this.addToken(TT.IDENTIFIER);
    }

    private isAlpha(c: string): boolean {
        return (c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z') || c == '_';
    }

    private isAlphaNumeric(c: string): boolean {
        return this.isAlpha(c) || this.isDigit(c);
    }
}