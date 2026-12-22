#pragma once
struct Order {
  int side;
  int quantity(int face) const { return face; }
};
struct Experiment {
  Order decide(double) const { return {-1}; }
};
