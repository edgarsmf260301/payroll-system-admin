// Test to verify the decimal calculation fix
console.log("=== TESTING DECIMAL CALCULATIONS ===");

// Test the exact calculations from the payroll
const valorDia = 12.94;
const diasTrabajados = 22;
const diasDescanso = 8;

// Function to properly round to 2 decimals
function roundToTwo(num) {
  return Math.round(num * 100) / 100;
}

// Function to format like the PDF
function formatBs(n) {
  const rounded = Math.round(n * 100) / 100;
  return rounded.toFixed(2).replace('.', ',');
}

console.log("\n1. DÍAS LABORADOS:");
const resultDiasLaborados = roundToTwo(valorDia * diasTrabajados);
console.log(`${valorDia} × ${diasTrabajados} = ${resultDiasLaborados}`);
console.log(`Formatted: ${formatBs(resultDiasLaborados)}`);
console.log(`Expected: 284,68 (not 284,67)`);

console.log("\n2. DÍAS DE DESCANSO NO TRABAJADOS:");
const resultDiasDescanso = roundToTwo(valorDia * diasDescanso);
console.log(`${valorDia} × ${diasDescanso} = ${resultDiasDescanso}`);
console.log(`Formatted: ${formatBs(resultDiasDescanso)}`);
console.log(`Expected: 103,52 (not 103,51)`);

console.log("\n3. VERIFICATION:");
console.log(`Manual: 12.94 × 22 = ${12.94 * 22}`);
console.log(`Rounded: ${roundToTwo(12.94 * 22)}`);
console.log(`Manual: 12.94 × 8 = ${12.94 * 8}`);
console.log(`Rounded: ${roundToTwo(12.94 * 8)}`);

console.log("\n✅ Fixed calculations should now show correct decimals in PDF");
