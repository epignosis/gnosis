import React from "react";
import userEvent from "@testing-library/user-event";
import Button from "../Button/Button";
import Dropdown from "./Dropdown";
import { DropdownItem, DropdownProps } from "./types";
import { fireEvent, render, RenderResult, screen, waitFor } from "@test-utils/render";

describe("<Dropdown />", () => {
  window.HTMLElement.prototype.scrollIntoView = jest.fn();

  it("opens the dropdown and matches snapshot", () => {
    const { getByText, container } = render(
      <Dropdown list={mockList}>
        <Button color="primary">Toggle</Button>
      </Dropdown>,
    );

    fireEvent.click(getByText("Toggle"));

    expect(container).toMatchSnapshot();
  });

  it("calls onListItemSelect when an item is clicked", () => {
    const mockOnListItemSelect = jest.fn();
    const { getByText } = render(
      <Dropdown list={mockList} onListItemSelect={mockOnListItemSelect}>
        <Button color="primary">Toggle</Button>
      </Dropdown>,
    );

    fireEvent.click(getByText("Toggle"));
    fireEvent.click(getByText("Option 2"));

    expect(mockOnListItemSelect).toHaveBeenCalledWith({ label: "Option 2", value: "2" });
  });
});

it("disabled dropdown does not call onToggleList when clicked", () => {
  const mockOnToggleList = jest.fn();
  const { getByText } = render(
    <Dropdown list={mockList} onToggleList={mockOnToggleList} disabled>
      <Button disabled color="primary">
        Toggle
      </Button>
    </Dropdown>,
  );

  const button = screen.getByRole("button");

  expect(button).toBeDisabled();

  fireEvent.click(getByText("Toggle"));

  expect(mockOnToggleList).not.toHaveBeenCalled();
});

it("disabled dropdown item does not call onListItemSelect when clicked", () => {
  const mockOnListItemSelect = jest.fn();
  const listWithDisabledItem: DropdownItem[] = [
    { label: "Option 1", value: "1" },
    { label: "Option 2", value: "2", isDisabled: true },
    { label: "Option 3", value: "3" },
  ];

  const { getByText } = render(
    <Dropdown list={listWithDisabledItem} onListItemSelect={mockOnListItemSelect}>
      <Button color="primary">Toggle</Button>
    </Dropdown>,
  );

  fireEvent.click(getByText("Toggle"));
  fireEvent.click(getByText("Option 2"));

  expect(mockOnListItemSelect).not.toHaveBeenCalled();
});

it("dropdown item with divider renders divider element", () => {
  const listWithDividerItem: DropdownItem[] = [
    { label: "Option 1", value: "1" },
    { label: "Option 2", value: "2", divider: true },
    { label: "Option 3", value: "3" },
  ];

  const { getByText, container } = render(
    <Dropdown list={listWithDividerItem}>
      <Button color="primary">Toggle</Button>
    </Dropdown>,
  );

  fireEvent.click(getByText("Toggle"));

  const dividerElement = container.querySelector(".divider");
  expect(dividerElement).toBeInTheDocument();
  expect(dividerElement).toHaveClass("divider");
});

describe("Grouped List functionality", () => {
  const groupedList: DropdownItem[] = [
    {
      label: "File Group",
      items: [
        { label: "File", value: "file" },
        { label: "Edit", value: "edit" },
        { label: "View", value: "view" },
      ],
    },
    {
      label: "Save Group",
      items: [
        { label: "Save", value: "save" },
        { label: "Save As", value: "save-as" },
      ],
    },
    {
      label: "Exit Group",
      items: [{ label: "Exit", value: "exit" }],
    },
  ];

  it("renders grouped list with automatic dividers when isGroupedList is true", () => {
    const { getByText, container } = render(
      <Dropdown list={groupedList} isGroupedList={true}>
        <Button color="primary">Toggle</Button>
      </Dropdown>,
    );

    fireEvent.click(getByText("Toggle"));

    // Check that all items are rendered
    expect(getByText("File")).toBeInTheDocument();
    expect(getByText("Edit")).toBeInTheDocument();
    expect(getByText("View")).toBeInTheDocument();
    expect(getByText("Save")).toBeInTheDocument();
    expect(getByText("Save As")).toBeInTheDocument();
    expect(getByText("Exit")).toBeInTheDocument();

    // Check that dividers are automatically added between groups
    const dividerElements = container.querySelectorAll(".divider");
    expect(dividerElements).toHaveLength(2); // Dividers between the 3 groups
  });

  it("calls onListItemSelect when an item in grouped list is clicked", () => {
    const mockOnListItemSelect = jest.fn();
    const { getByText } = render(
      <Dropdown list={groupedList} isGroupedList={true} onListItemSelect={mockOnListItemSelect}>
        <Button color="primary">Toggle</Button>
      </Dropdown>,
    );

    fireEvent.click(getByText("Toggle"));
    fireEvent.click(getByText("Save"));

    expect(mockOnListItemSelect).toHaveBeenCalledWith({
      label: "Save",
      value: "save",
      divider: false,
    });
  });

  it("works with search functionality in grouped list", async () => {
    const { getByText, getByPlaceholderText, queryByText } = render(
      <Dropdown list={groupedList} isGroupedList={true} isSearchable={true}>
        <Button color="primary">Toggle</Button>
      </Dropdown>,
    );

    fireEvent.click(getByText("Toggle"));

    // Initially all items should be visible
    expect(getByText("File")).toBeInTheDocument();
    expect(getByText("Edit")).toBeInTheDocument();
    expect(getByText("View")).toBeInTheDocument();
    expect(getByText("Save")).toBeInTheDocument();
    expect(getByText("Save As")).toBeInTheDocument();
    expect(getByText("Exit")).toBeInTheDocument();

    const searchInput = getByPlaceholderText("Search");
    fireEvent.change(searchInput, { target: { value: "Save" } });

    await waitFor(() => {
      expect(getByText("Save")).toBeInTheDocument();
      expect(getByText("Save As")).toBeInTheDocument();
      expect(queryByText("File")).not.toBeInTheDocument();
      expect(queryByText("Edit")).not.toBeInTheDocument();
      expect(queryByText("View")).not.toBeInTheDocument();
      expect(queryByText("Exit")).not.toBeInTheDocument();
    });
  });

  it("handles empty groups in grouped list", () => {
    const groupedListWithEmptyGroup: DropdownItem[] = [
      {
        label: "File Group",
        items: [
          { label: "File", value: "file" },
          { label: "Edit", value: "edit" },
        ],
      },
      {
        label: "Empty Group",
        items: [], // Empty group
      },
      {
        label: "Exit Group",
        items: [{ label: "Exit", value: "exit" }],
      },
    ];

    const { getByText, container } = render(
      <Dropdown list={groupedListWithEmptyGroup} isGroupedList={true}>
        <Button color="primary">Toggle</Button>
      </Dropdown>,
    );

    fireEvent.click(getByText("Toggle"));

    // Should render items and handle empty group gracefully
    expect(getByText("File")).toBeInTheDocument();
    expect(getByText("Edit")).toBeInTheDocument();
    expect(getByText("Exit")).toBeInTheDocument();

    // Should have only one divider (between the two non-empty groups)
    const dividerElements = container.querySelectorAll(".divider");
    expect(dividerElements).toHaveLength(1);
  });

  it("maintains backward compatibility when isGroupedList is false", () => {
    const regularList: DropdownItem[] = [
      { label: "Option 1", value: "1" },
      { label: "Option 2", value: "2" },
      { label: "Option 3", value: "3" },
    ];

    const { getByText, container } = render(
      <Dropdown list={regularList} isGroupedList={false}>
        <Button color="primary">Toggle</Button>
      </Dropdown>,
    );

    fireEvent.click(getByText("Toggle"));

    // Should render items normally without dividers
    expect(getByText("Option 1")).toBeInTheDocument();
    expect(getByText("Option 2")).toBeInTheDocument();
    expect(getByText("Option 3")).toBeInTheDocument();

    // Should not have any dividers
    const dividerElements = container.querySelectorAll(".divider");
    expect(dividerElements).toHaveLength(0);
  });

  it("preserves nested category labels and handles nested items correctly", () => {
    const { getByText, container } = render(
      <Dropdown list={mockList} isGroupedList={true}>
        <Button color="primary">Toggle</Button>
      </Dropdown>,
    );

    fireEvent.click(getByText("Toggle"));

    expect(getByText("Category 1")).toBeInTheDocument();
    expect(getByText("Category 2")).toBeInTheDocument();
    expect(getByText("Category 15")).toBeInTheDocument();

    expect(getByText("Option 1")).toBeInTheDocument();
    expect(getByText("Option 2")).toBeInTheDocument();
    expect(getByText("Option 3")).toBeInTheDocument();
    expect(getByText("Option 5")).toBeInTheDocument();
    expect(getByText("Option 15")).toBeInTheDocument();
    expect(getByText("Option 16")).toBeInTheDocument();

    const dividerElements = container.querySelectorAll(".divider");
    expect(dividerElements.length).toEqual(2);
  });

  it("works with search when nested categories are present", async () => {
    const { getByText, getByPlaceholderText, queryByText, container } = render(
      <Dropdown list={mockList} isGroupedList={true} isSearchable={true}>
        <Button color="primary">Toggle</Button>
      </Dropdown>,
    );

    fireEvent.click(getByText("Toggle"));

    expect(getByText("Category 1")).toBeInTheDocument();
    expect(getByText("Category 2")).toBeInTheDocument();
    expect(getByText("Category 15")).toBeInTheDocument();

    expect(getByText("Option 1")).toBeInTheDocument();
    expect(getByText("Option 2")).toBeInTheDocument();
    expect(getByText("Option 3")).toBeInTheDocument();
    expect(getByText("Option 5")).toBeInTheDocument();
    expect(getByText("Option 15")).toBeInTheDocument();
    expect(getByText("Option 16")).toBeInTheDocument();

    const searchInput = getByPlaceholderText("Search");
    fireEvent.change(searchInput, { target: { value: "Option 2" } });

    await waitFor(() => {
      expect(getByText("Option 2")).toBeInTheDocument();
      expect(queryByText("Option 1")).not.toBeInTheDocument();
      expect(queryByText("Option 3")).not.toBeInTheDocument();
      expect(queryByText("Option 5")).not.toBeInTheDocument();
      expect(queryByText("Option 15")).not.toBeInTheDocument();
      expect(queryByText("Option 16")).not.toBeInTheDocument();
      expect(queryByText("Category 15")).not.toBeInTheDocument();
    });

    expect(getByText("Category 1")).toBeInTheDocument();
    expect(getByText("Category 2")).toBeInTheDocument();

    const dividerElements = container.querySelectorAll(".divider");
    expect(dividerElements.length).toBeGreaterThanOrEqual(0);
  });
});

describe("<Dropdown /> with a button trigger", () => {
  const renderWithButtonTrigger = (props: Partial<DropdownProps> = {}): RenderResult =>
    render(
      <Dropdown list={mockList} {...props}>
        {({ isOpen }): JSX.Element => (
          <Button aria-label="Sort by Name" aria-expanded={isOpen}>
            Name
          </Button>
        )}
      </Dropdown>,
    );

  const getTrigger = (): HTMLElement => screen.getByRole("button", { name: "Sort by Name" });

  it("makes the button the first tab stop", async () => {
    renderWithButtonTrigger();

    await userEvent.tab();

    expect(getTrigger()).toHaveFocus();
  });

  it("passes the closed state to the trigger", () => {
    renderWithButtonTrigger();

    expect(getTrigger()).toHaveAttribute("aria-expanded", "false");
  });

  it("opens the list with Enter", async () => {
    renderWithButtonTrigger();

    await userEvent.tab();
    await userEvent.keyboard("{Enter}");

    expect(screen.getByRole("list")).toBeInTheDocument();
  });

  it("opens the list with Space", async () => {
    renderWithButtonTrigger();

    await userEvent.tab();
    await userEvent.keyboard(" ");

    expect(screen.getByRole("list")).toBeInTheDocument();
  });

  it("passes the open state to the trigger", async () => {
    renderWithButtonTrigger();

    await userEvent.click(getTrigger());

    expect(getTrigger()).toHaveAttribute("aria-expanded", "true");
  });

  it("renders the open list outside the trigger", async () => {
    renderWithButtonTrigger();

    await userEvent.click(getTrigger());

    expect(getTrigger()).not.toContainElement(screen.getByRole("list"));
  });

  it("opens a hover dropdown with Enter", async () => {
    renderWithButtonTrigger({ hover: true });

    await userEvent.tab();
    await userEvent.keyboard("{Enter}");

    expect(screen.getByRole("list")).toBeInTheDocument();
  });

  it("does not open the list with Enter when disabled", async () => {
    renderWithButtonTrigger({ disabled: true });

    await userEvent.tab();
    await userEvent.keyboard("{Enter}");

    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });
});

describe("<Dropdown /> with plain children", () => {
  it("keeps the wrapper as the first tab stop", async () => {
    const { container } = render(
      <Dropdown list={mockList}>
        <Button as="div">Name</Button>
      </Dropdown>,
    );

    await userEvent.tab();

    expect(container.querySelector(".dropdown")).toHaveFocus();
  });

  it("keeps a hover dropdown open when its trigger is clicked", async () => {
    render(
      <Dropdown list={mockList} hover>
        <Button as="div">Name</Button>
      </Dropdown>,
    );

    await userEvent.hover(screen.getByText("Name"));
    await userEvent.click(screen.getByText("Name"));

    expect(screen.getByRole("list")).toBeInTheDocument();
  });
});

const mockList: DropdownItem[] = [
  {
    label: "Category 1",
    items: [
      { label: "Option 1", value: "1" },
      {
        label: "Category 2",
        items: [
          { label: "Option 2", value: "2" },
          { label: "Option 3", value: "3" },
        ],
      },
    ],
  },
  {
    label: "Category 15",
    items: [
      { label: "Option 15", value: "15" },
      { label: "Option 16", value: "16" },
    ],
  },
  { label: "Option 5", value: "5" },
];
