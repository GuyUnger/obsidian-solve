import { BaseStatefulPipelineStage } from "@/pipelines/definition/stages/BaseStatefulPipelineStage";
import { IExpressionProcessorState } from "@/pipelines/stages/expression/state/IExpressionProcessorState";
import { logger } from "@/utilities/Logger";

export class ParenthesesBalancingStage extends BaseStatefulPipelineStage<
	IExpressionProcessorState,
	string
> {
	protected execute(
		state: IExpressionProcessorState,
		request: string
	): string {
		return this.balanceParentheses(request);
	}

	/**
	 * Balances parentheses in an expression by adding missing opening or closing parentheses.
	 * If there are too many closing parentheses, adds opening parentheses at the beginning.
	 * If there are too many opening parentheses, adds closing parentheses at the end.
	 * 
	 * Examples:
	 * - "2-8)/2+5)*(3+2" -> "((2-8)/2+5)*(3+2)"  
	 * - "((2+3*4" -> "((2+3*4))"
	 * - "2+3)" -> "(2+3)"
	 * 
	 * @param expression The mathematical expression to balance
	 * @returns The balanced expression
	 */
	private balanceParentheses(expression: string): string {
		let openCount = 0;
		let closeCount = 0;
		let balance = 0;
		let minBalance = 0;

		// First pass: count parentheses and track the minimum balance
		for (const char of expression) {
			if (char === '(') {
				balance++;
				openCount++;
			} else if (char === ')') {
				balance--;
				closeCount++;
				// Track the most negative balance (excess closing parentheses)
				minBalance = Math.min(minBalance, balance);
			}
		}

		let balancedExpression = expression;

		// If we have excess closing parentheses (minBalance < 0),
		// add that many opening parentheses at the beginning
		if (minBalance < 0) {
			const openingParentheses = '('.repeat(-minBalance);
			balancedExpression = openingParentheses + balancedExpression;
			logger.debug(`ParenthesesBalancingStage: Added ${-minBalance} opening parentheses at the beginning`);
		}

		// If we still have unmatched opening parentheses after adding opening ones,
		// add closing parentheses at the end
		const finalBalance = balance - minBalance; // This is the net excess of opening parentheses
		if (finalBalance > 0) {
			const closingParentheses = ')'.repeat(finalBalance);
			balancedExpression = balancedExpression + closingParentheses;
			logger.debug(`ParenthesesBalancingStage: Added ${finalBalance} closing parentheses at the end`);
		}

		// Log the transformation if any changes were made
		if (balancedExpression !== expression) {
			logger.debug(`ParenthesesBalancingStage: Transformed "${expression}" -> "${balancedExpression}"`);
		}

		return balancedExpression;
	}
}

export const SharedParenthesesBalancingStage = new ParenthesesBalancingStage();