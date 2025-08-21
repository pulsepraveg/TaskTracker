import { createSlice } from "@reduxjs/toolkit";

const navbarSlice = createSlice({
  name: "navbar",
  initialState: {
    isMobileMenuOpen: false,
    isSideBarOpen: true, // Sidebar is visible by default
  },
  reducers: {
    toggleMobileMenu: (state) => {
      state.isMobileMenuOpen = !state.isMobileMenuOpen;
    },
    toggleSideBarMenu: (state) => {
      state.isSideBarOpen = !state.isSideBarOpen; // ✅ Corrected this line
    },
  },
});

export const { toggleMobileMenu, toggleSideBarMenu } = navbarSlice.actions;
export default navbarSlice.reducer;
