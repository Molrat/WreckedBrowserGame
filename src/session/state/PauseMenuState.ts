// The pause menu as one client sees it: who opened it and which item is selected.
export type PauseMenuState = {
  seatId: string;
  selectedIndex: number;
  showingControls: boolean;
};
