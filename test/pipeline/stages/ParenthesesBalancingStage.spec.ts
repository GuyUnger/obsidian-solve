import { ParenthesesBalancingStage } from "@/pipelines/stages/expression/ParenthesesBalancingStage";
import { IExpressionProcessorState } from "@/pipelines/stages/expression/state/IExpressionProcessorState";
import { beforeAll, describe, expect, test } from "@jest/globals";

let state: IExpressionProcessorState;
let stage: ParenthesesBalancingStage;

beforeAll(() => {
	state = {
		lineNumber: 0,
		originalLineText: "",
	};
	stage = new ParenthesesBalancingStage();
});

describe("Parentheses Balancing", () => {
	test("Already balanced - no change", () => {
		const result = stage.process(state, "(2+3)*4");
		expect(result).toBe("(2+3)*4");
	});

	test("No parentheses - no change", () => {
		const result = stage.process(state, "2+3*4");
		expect(result).toBe("2+3*4");
	});

	test("Excess closing parentheses - add opening at start", () => {
		const result = stage.process(state, "2-8)/2+5)*(3+2");
		expect(result).toBe("((2-8)/2+5)*(3+2)");
	});

	test("Single excess closing parenthesis", () => {
		const result = stage.process(state, "2+3)");
		expect(result).toBe("(2+3)");
	});

	test("Multiple excess closing parentheses", () => {
		const result = stage.process(state, "1+2)+3)+4");
		expect(result).toBe("((1+2)+3)+4");
	});

	test("Excess opening parentheses - add closing at end", () => {
		const result = stage.process(state, "((2+3*4");
		expect(result).toBe("((2+3*4))");
	});

	test("Single excess opening parenthesis", () => {
		const result = stage.process(state, "(2+3*4");
		expect(result).toBe("(2+3*4)");
	});

	test("Multiple excess opening parentheses", () => {
		const result = stage.process(state, "(((1+2)+3");
		expect(result).toBe("(((1+2)+3))");
	});

	test("Complex mixed case - closing then opening excess", () => {
		const result = stage.process(state, "2+3)*((4+5");
		expect(result).toBe("(2+3)*((4+5))");
	});

	test("Complex expression from user example", () => {
		const result = stage.process(state, "2-8)/2+5)*(3+2");
		expect(result).toBe("((2-8)/2+5)*(3+2)");
	});

	test("Nested balanced parentheses - no change", () => {
		const result = stage.process(state, "((2+3)*(4+5))+6");
		expect(result).toBe("((2+3)*(4+5))+6");
	});

	test("Empty parentheses", () => {
		const result = stage.process(state, "2+()");
		expect(result).toBe("2+()");
	});

	test("Only parentheses", () => {
		const result = stage.process(state, "))(((");
		expect(result).toBe("(())((()))");
	});

	test("Parentheses with spaces", () => {
		const result = stage.process(state, "( 2 + 3 ) * 4 )");
		expect(result).toBe("(( 2 + 3 ) * 4 )");
	});

	test("Function-like expressions", () => {
		const result = stage.process(state, "sin(30) + cos(45))");
		expect(result).toBe("(sin(30) + cos(45))");
	});

	test("Very unbalanced expression", () => {
		const result = stage.process(state, ")))(((1+2)))(((");
		expect(result).toBe("((()))(((1+2)))((()))");
	});

	test("Expression with equals sign", () => {
		const result = stage.process(state, "((2+3) = 5");
		expect(result).toBe("((2+3) = 5)");
	});
});