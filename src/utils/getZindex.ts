let currentZIndex = 1000;

export const getNextZIndex = () => {
  currentZIndex += 10;
  return currentZIndex;
};

export const resetZIndex = () => {
  currentZIndex = 1000;
};
