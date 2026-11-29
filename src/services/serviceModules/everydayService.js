// src/services/serviceModules/everydayService.js
// Everyday Assistance Module: Mandi Rates, Utility Bills, Reminders

const MANDI_RATES_DATA = {
  wheat: { commodity: 'Wheat (गेहूं)', benchmark: 2275, mandiMin: 2350, mandiMax: 2580, arrival: 'Steady', moisture: 'Clear' },
  paddy: { commodity: 'Paddy / Rice (धान)', benchmark: 2183, mandiMin: 2250, mandiMax: 2420, arrival: 'High', moisture: 'Optimal' },
  mustard: { commodity: 'Mustard (सरसों)', benchmark: 5650, mandiMin: 5400, mandiMax: 5800, arrival: 'Moderate', moisture: 'Dry' },
  soybean: { commodity: 'Soybean (सोयाबीन)', benchmark: 4600, mandiMin: 4500, mandiMax: 4850, arrival: 'Normal', moisture: 'Clear' }
};

function getMandiRates(crop = 'wheat') {
  const key = crop.toLowerCase();
  return MANDI_RATES_DATA[key] || MANDI_RATES_DATA.wheat;
}

module.exports = {
  getMandiRates
};
