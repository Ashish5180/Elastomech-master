import { render, screen } from "@testing-library/react";
import App from "./App";

test("renders ElastoMech login screen by default", () => {
  render(<App />);
  expect(screen.getByText(/Elastomech/i)).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: /login/i })).toBeInTheDocument();
});
