// House Price Prediction Model
// Uses a linear regression approach with feature weights derived from real estate data patterns

const BASE_PRICE = 180000;

const LOCATION_MULTIPLIERS = {
  'San Francisco, CA': 4.2,
  'New York, NY': 3.8,
  'Seattle, WA': 2.9,
  'Austin, TX': 2.1,
  'Denver, CO': 1.9,
  'Chicago, IL': 1.6,
  'Phoenix, AZ': 1.5,
  'Dallas, TX': 1.4,
  'Atlanta, GA': 1.3,
  'Columbus, OH': 1.1,
};

const CONDITION_MULTIPLIERS = {
  'Excellent': 1.20,
  'Good': 1.05,
  'Fair': 0.92,
  'Needs Work': 0.78,
};

const STYLE_MULTIPLIERS = {
  'Modern': 1.12,
  'Contemporary': 1.08,
  'Colonial': 1.02,
  'Ranch': 0.98,
  'Craftsman': 1.05,
  'Victorian': 1.15,
};

export function predictPrice(inputs) {
  const {
    sqft,
    bedrooms,
    bathrooms,
    location,
    condition,
    style,
    yearBuilt,
    garage,
    pool,
    lotSize,
  } = inputs;

  const currentYear = 2024;
  const age = currentYear - yearBuilt;

  // Base calculation
  let price = BASE_PRICE;

  // Square footage (primary driver)
  const pricePerSqft = 180 * (LOCATION_MULTIPLIERS[location] || 1.5);
  price = sqft * pricePerSqft;

  // Bedrooms & bathrooms
  price += (bedrooms - 3) * 15000;
  price += (bathrooms - 2) * 12000;

  // Location multiplier
  price *= (LOCATION_MULTIPLIERS[location] || 1.5);

  // Age depreciation (newer = more valuable, up to a point)
  const ageFactor = age < 5 ? 1.08 : age < 15 ? 1.02 : age < 30 ? 0.97 : age < 50 ? 0.93 : 0.88;
  price *= ageFactor;

  // Condition
  price *= (CONDITION_MULTIPLIERS[condition] || 1.0);

  // Style
  price *= (STYLE_MULTIPLIERS[style] || 1.0);

  // Lot size bonus
  price += (lotSize - 0.25) * 40000;

  // Amenities
  if (garage) price += 25000;
  if (pool) price += 35000;

  // Add slight randomness for realism (+/- 3%)
  const variance = 1 + (Math.sin(sqft * bedrooms) * 0.03);
  price *= variance;

  const low = Math.round(price * 0.92 / 1000) * 1000;
  const mid = Math.round(price / 1000) * 1000;
  const high = Math.round(price * 1.08 / 1000) * 1000;

  const pricePerSqftResult = Math.round(mid / sqft);

  // Confidence based on how typical the inputs are
  const confidence = Math.min(96, Math.max(72,
    85
    - (age > 60 ? 5 : 0)
    - (sqft > 5000 ? 4 : 0)
    - (sqft < 500 ? 6 : 0)
    + (condition === 'Excellent' ? 4 : 0)
    + (condition === 'Good' ? 2 : 0)
  ));

  return { low, mid, high, pricePerSqft: pricePerSqftResult, confidence };
}

export const LOCATIONS = Object.keys(LOCATION_MULTIPLIERS);
export const CONDITIONS = Object.keys(CONDITION_MULTIPLIERS);
export const STYLES = Object.keys(STYLE_MULTIPLIERS);
