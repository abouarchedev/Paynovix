export const cacheKeyForTest = 'paynovix.rates'
export function readFixture() {
  return {
    result: 'success',
    base_code: 'MAD',
    time_last_update_unix: 1796860952,
    time_next_update_unix: 1796948782,
    rates: {
      MAD: 1,
      EUR: 0.09,
      USD: 0.1,
      GBP: 0.075,
      CAD: 0.14,
      CHF: 0.084,
      JPY: 16,
      SAR: 0.37,
      AED: 0.36,
    },
  }
}
