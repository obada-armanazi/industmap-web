export const selectCountries = (state) => state.location.countries
export const selectGovernoratesFor = (countryId) => (state) => state.location.governoratesByCountry[countryId] || []
export const selectCitiesFor = (governorateId) => (state) => state.location.citiesByGovernorate[governorateId] || []
export const selectLocationLoading = (state) => state.location.loading
export const selectLocationError = (state) => state.location.error
