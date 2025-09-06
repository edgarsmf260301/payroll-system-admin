// Test final calculation fix - rounding daily value before multiplication
console.log("=== TESTING FINAL CALCULATION FIX ===");

// Test data from payroll receipt
const salarioBase = 247.78;
const bonoNocturno = 140.40;
const diasTrabajados = 22;
const diasDescanso = 8;

// Function to properly round to 2 decimals
function roundToTwo(num) {
  return Math.round(num * 100) / 100;
}

// Calculate daily value with proper rounding BEFORE multiplication
const valorDiaSinRedondear = (salarioBase + bonoNocturno) / 30;
const valorDiaRedondeado = roundToTwo(valorDiaSinRedondear);

console.log("\n=== DAILY VALUE CALCULATION ===");
console.log(`Salary Base: ${salarioBase}`);
console.log(`Night Bonus: ${bonoNocturno}`);
console.log(`Total Monthly: ${salarioBase + bonoNocturno}`);
console.log(`Daily value (unrounded): ${valorDiaSinRedondear}`);
console.log(`Daily value (rounded): ${valorDiaRedondeado}`);

console.log("\n=== DAYS WORKED CALCULATION ===");
const diasLaboradosIncorrecto = roundToTwo(diasTrabajados * valorDiaSinRedondear);
const diasLaboradosCorrecto = roundToTwo(diasTrabajados * valorDiaRedondeado);

console.log(`Wrong way: ${diasTrabajados} × ${valorDiaSinRedondear} = ${diasLaboradosIncorrecto}`);
console.log(`Correct way: ${diasTrabajados} × ${valorDiaRedondeado} = ${diasLaboradosCorrecto}`);

console.log("\n=== REST DAYS CALCULATION ===");
const diasDescansoIncorrecto = roundToTwo(diasDescanso * valorDiaSinRedondear);
const diasDescansoCorrecto = roundToTwo(diasDescanso * valorDiaRedondeado);

console.log(`Wrong way: ${diasDescanso} × ${valorDiaSinRedondear} = ${diasDescansoIncorrecto}`);
console.log(`Correct way: ${diasDescanso} × ${valorDiaRedondeado} = ${diasDescansoCorrecto}`);

console.log("\n=== VERIFICATION ===");
console.log(`✅ Days worked should show: 284,68 (not 284,67)`);
console.log(`✅ Rest days should show: 103,52 (not 103,51)`);
console.log(`✅ Daily value is rounded to ${valorDiaRedondeado} before multiplication`);
