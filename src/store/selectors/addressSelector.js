export const selectAddresses = (state) => state.addresses.items
export const selectAddressesLoading = (state) => state.addresses.loading
export const selectAddressesError = (state) => state.addresses.error
export const selectDefaultAddress = (state) => state.addresses.items.find((item) => item.is_default) || state.addresses.items[0] || null
