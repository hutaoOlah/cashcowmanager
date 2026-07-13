declare interface Window {
  ethereum:any,
  eventEmitter:any
}
declare global {
  var ethereum:any;
  var eventEmitter:any;
  var walletReady:boolean;
  var okexchain:any;
  var bitkeep:any;
  var gatewallet:any;
  var homeLoadingProgress:number;
  var loadedHome:boolead;
  var signingTimer:number,
  var walletReady:boolean;
  
  interface Number {  
    plus(n:number | string): number;  
    minus(n:number | string): number;  
    times(n:number | string): number;  
    div(n:number | string): number;  
    toFormatSeparator(decimalPlaces?:number): string;  
    toFixedDecimal(decimalPlaces:number):number
  };
  interface String {
    toFixedDecimal(decimalPlaces:number):string;
    trimAll():string
  }
}


export {};
