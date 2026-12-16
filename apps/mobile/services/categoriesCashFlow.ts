// Reuse the existing authenticated reads; never request unsafe report aggregates.
export { getTransactionCategories as getCategories } from "./transactions";
