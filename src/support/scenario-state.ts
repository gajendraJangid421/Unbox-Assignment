export interface ScenarioState {
  selectedProductId?: string;
  selectedProductName?: string;
  comparisonProductId?: string;
  comparisonProductName?: string;
  cartTotalBeforeQuantityChange?: number;
  cartTotalAfterQuantityChange?: number;
  selectedProductPrice?: number;
  cartQuantity?: number;
}

export function createScenarioState(): ScenarioState {
  return {};
}
