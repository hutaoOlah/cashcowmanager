
import BigNumber from "bignumber.js";

Number.prototype.plus = function (n: number | string): number {
  return BigNumber(Number(this)).plus(n).toNumber()
};

Number.prototype.minus = function (n: number | string): number {
  return BigNumber(Number(this)).minus(n).toNumber()
};

Number.prototype.times = function (n: number | string): number {
  return BigNumber(Number(this)).times(n).toNumber()
};

Number.prototype.div = function (n: number | string): number {
  return BigNumber(Number(this)).div(n).toNumber()
};

Number.prototype.toFormatSeparator = function (decimalPlaces?:number): string {
  const bn = BigNumber(Number(this))
  return decimalPlaces == null ? bn.toFormat() : bn.toFormat(decimalPlaces)
};

Number.prototype.toFixedDecimal = function (decimalPlaces:number): number {
  return Number(BigNumber(Number(this)).toFixed(decimalPlaces, BigNumber.ROUND_DOWN))
};

String.prototype.toFixedDecimal = function (decimalPlaces:number): string {
  return BigNumber(String(this)).toFixed(decimalPlaces, BigNumber.ROUND_DOWN)
};

String.prototype.trimAll = function (): string {
  return this.replace(/\s+/g, '');
};

