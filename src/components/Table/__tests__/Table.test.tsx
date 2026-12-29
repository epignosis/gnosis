import React from "react";
import { faker } from "@faker-js/faker";
import userEvent from "@testing-library/user-event";
import Table from "../Table";
import { TableHandlers } from "../types";
import { act, render, screen } from "@test-utils/render";

const COLUMNS = [
  {
    accessor: "header1",
    cell: "Header1",
    classNames: ["header1"],
  },
  {
    accessor: "header2",
    cell: "Header2",
    classNames: ["header2"],
  },
  {
    accessor: "header3",
    cell: "Header3",
    classNames: ["header3"],
  },
  {
    accessor: "header4",
    cell: "Header4",
    classNames: ["header4"],
  },
  {
    accessor: "header5",
    cell: "Header5",
    classNames: ["header5"],
  },
];

const ROWS = [
  {
    id: "id1",
    description: "description1",
    name: "name1",
    category: "category1",
    code: "code1",
    date: "date1",
  },
  {
    id: "id2",
    description: "description2",
    name: "name2",
    category: "category2",
    code: "code2",
    date: "date2",
  },
  {
    id: "id3",
    description: "description3",
    name: "name3",
    category: "category3",
    code: "code3",
    date: "date3",
  },
  {
    id: "id4",
    description: "description4",
    name: "name4",
    category: "category4",
    code: "code4",
    date: "date4",
  },
];

const MOBILE_COLUMNS = [
  {
    accessor: "name",
    cell: "Name",
  },
  {
    accessor: "status",
    cell: "Status",
  },
  {
    accessor: "owner",
    cell: "Owner",
  },
];

const MOBILE_ROWS = [
  {
    id: 1,
    name: "Mobile row primary value",
    status: "Pending",
    owner: "Ada",
  },
];

const MOBILE_COLUMNS_WITHOUT_SECONDARY = [
  {
    accessor: "name",
    cell: "Name",
  },
];

const MOBILE_ROWS_WITHOUT_SECONDARY = [
  {
    id: 2,
    name: "Standalone mobile value",
  },
];

const EMPTY_STATE = {
  title: faker.helpers.unique(faker.lorem.word),
  info: faker.helpers.unique(faker.lorem.word),
};

const setWindowWidth = (width: number): void => {
  Object.defineProperty(window, "innerWidth", {
    configurable: true,
    writable: true,
    value: width,
  });
};

const renderTable = (props: Partial<React.ComponentProps<typeof Table>> = {}) =>
  render(<Table rows={ROWS} columns={COLUMNS} emptyState={EMPTY_STATE} {...props} />);

describe("<Table>", () => {
  const setupMobileTable = (
    props: Partial<React.ComponentProps<typeof Table>> = {},
  ): ReturnType<typeof render> => {
    setWindowWidth(480);
    return renderTable({ rows: MOBILE_ROWS, columns: MOBILE_COLUMNS, ...props });
  };

  const setupExpandedMobileRow = async (
    props: Partial<React.ComponentProps<typeof Table>> = {},
  ): Promise<void> => {
    setupMobileTable(props);
    await userEvent.click(screen.getByRole("button", { name: "Expand row details" }));
  };

  beforeEach(() => {
    setWindowWidth(1280);
  });

  it("renders empty state cell with colspan for visible columns", () => {
    renderTable({ rows: [], selectable: true });

    expect(screen.getByText(EMPTY_STATE.title).closest("td")).toHaveAttribute("colspan", "6");
  });

  it("renders table in document", () => {
    const { getByTestId } = renderTable();
    const table = getByTestId("table");

    expect(table).toBeInTheDocument();
  });

  it("renders visible table", () => {
    const { getByTestId } = renderTable();
    const table = getByTestId("table");

    expect(table).toBeVisible();
  });

  it("matches snapshot", () => {
    const { container } = renderTable({ id: "table-1" });

    expect(container).toMatchSnapshot();
  });

  describe("sortable headers", () => {
    const SORTING = { column: "header1", isDescending: false };

    it("matches snapshot", () => {
      const { container } = renderTable({ id: "table-sorted", sorting: SORTING });

      expect(container.querySelector("thead")).toMatchSnapshot();
    });

    it("renders a sort button inside each sortable header", () => {
      renderTable({ sorting: SORTING });

      expect(screen.getByRole("button", { name: "Header1" })).toBeInTheDocument();
      expect(screen.getByTestId("header1-sorting")).toHaveAttribute("aria-hidden", "true");
    });

    it("renders plain text without a button for non-sortable headers", () => {
      renderTable({
        sorting: SORTING,
        columns: [...COLUMNS.slice(0, 4), { ...COLUMNS[4], sortableHeader: false }],
      });

      expect(screen.queryByRole("button", { name: "Header5" })).not.toBeInTheDocument();
      expect(screen.getByTestId("header5-column")).not.toHaveAttribute("aria-sort");
    });

    it("does not render sort buttons without sorting", () => {
      renderTable();

      expect(screen.queryByRole("button", { name: "Header1" })).not.toBeInTheDocument();
      expect(screen.getByTestId("header1-column")).not.toHaveAttribute("aria-sort");
    });

    it("reflects the sorting state with aria-sort", () => {
      renderTable({ sorting: SORTING });

      expect(screen.getByTestId("header1-column")).toHaveAttribute("aria-sort", "ascending");
      expect(screen.getByTestId("header2-column")).toHaveAttribute("aria-sort", "none");
    });

    it("reaches the sort button with Tab", async () => {
      renderTable({ sorting: SORTING });

      await userEvent.tab();

      expect(screen.getByRole("button", { name: "Header1" })).toHaveFocus();
    });

    it("toggles the sort order with Enter", async () => {
      const onSortingChanged = jest.fn();
      renderTable({ sorting: SORTING, onSortingChanged });

      screen.getByRole("button", { name: "Header1" }).focus();
      await userEvent.keyboard("{Enter}");

      expect(onSortingChanged).toHaveBeenCalledWith({ column: "header1", isDescending: true });
      expect(screen.getByTestId("header1-column")).toHaveAttribute("aria-sort", "descending");
    });

    it("sorts a different column with Space", async () => {
      const onSortingChanged = jest.fn();
      renderTable({ sorting: SORTING, onSortingChanged });

      screen.getByRole("button", { name: "Header2" }).focus();
      await userEvent.keyboard(" ");

      expect(onSortingChanged).toHaveBeenCalledWith({ column: "header2", isDescending: false });
      expect(screen.getByTestId("header2-column")).toHaveAttribute("aria-sort", "ascending");
      expect(screen.getByTestId("header1-column")).toHaveAttribute("aria-sort", "none");
    });

    it("disables the sort buttons when the table is disabled", () => {
      renderTable({ sorting: SORTING, disabled: true });

      expect(screen.getByRole("button", { name: "Header1" })).toBeDisabled();
    });
  });

  it("renders the mobile primary value", () => {
    setupMobileTable();

    expect(screen.getByText("Mobile row primary value")).toBeInTheDocument();
  });

  it("hides status value before mobile row expansion", () => {
    setupMobileTable();

    expect(screen.queryByText("Pending")).not.toBeInTheDocument();
  });

  it("hides owner value before mobile row expansion", () => {
    setupMobileTable();

    expect(screen.queryByText("Ada")).not.toBeInTheDocument();
  });

  it("renders status label after expansion", async () => {
    await setupExpandedMobileRow();

    expect(screen.getAllByText("Status")).toHaveLength(2);
  });

  it("renders status value after expansion", async () => {
    await setupExpandedMobileRow();

    expect(screen.getByText("Pending")).toBeInTheDocument();
  });

  it("renders owner label after expansion", async () => {
    await setupExpandedMobileRow();

    expect(screen.getAllByText("Owner")).toHaveLength(2);
  });

  it("renders owner value after expansion", async () => {
    await setupExpandedMobileRow();

    expect(screen.getByText("Ada")).toBeInTheDocument();
  });

  it("expands a mobile row when the row is clicked", async () => {
    setupMobileTable();

    await userEvent.click(screen.getByText("Mobile row primary value"));

    expect(screen.getByText("Pending")).toBeInTheDocument();
  });

  it("expands a mobile row when the expand button is clicked", async () => {
    await setupExpandedMobileRow();

    expect(screen.getByText("Pending")).toBeInTheDocument();
  });

  it("calls onRowSelect when selecting a mobile row checkbox", async () => {
    const onRowSelect = jest.fn();

    setupMobileTable({
      selectable: true,
      onRowSelect,
    });

    await userEvent.click(screen.getByTestId("checkbox-label-table-entry-1-select"));

    expect(onRowSelect).toHaveBeenCalled();
  });

  it("does not expand mobile row when selecting a checkbox", async () => {
    setupMobileTable({
      selectable: true,
      onRowSelect: jest.fn(),
    });

    await userEvent.click(screen.getByTestId("checkbox-label-table-entry-1-select"));

    expect(screen.queryByText("Pending")).not.toBeInTheDocument();
  });

  it("hides expand button without secondary mobile columns", () => {
    setWindowWidth(480);

    renderTable({
      rows: MOBILE_ROWS_WITHOUT_SECONDARY,
      columns: MOBILE_COLUMNS_WITHOUT_SECONDARY,
    });

    expect(screen.queryByRole("button", { name: "Expand row details" })).not.toBeInTheDocument();
  });

  it("does not expand mobile rows without secondary columns", async () => {
    setWindowWidth(480);

    renderTable({
      rows: MOBILE_ROWS_WITHOUT_SECONDARY,
      columns: MOBILE_COLUMNS_WITHOUT_SECONDARY,
    });

    await userEvent.click(screen.getByText("Standalone mobile value"));

    expect(screen.queryByRole("button", { name: "Collapse row details" })).not.toBeInTheDocument();
  });

  it("renders custom header cell output as the mobile detail label", async () => {
    const columns = [
      MOBILE_COLUMNS[0],
      { accessor: "status", cell: (): JSX.Element => <span>Custom Status</span> },
      MOBILE_COLUMNS[2],
    ];

    await setupExpandedMobileRow({ columns });

    const detailLabel = screen
      .getAllByText("Custom Status")
      .find((element) => element.closest(".table-mobile-row-details__label"));

    expect(detailLabel).toBeInTheDocument();
  });

  it("does not expand mobile row when clicking right actions", async () => {
    setupMobileTable({
      renderMobileActions: () => (
        <button type="button" aria-label="Row action">
          Action
        </button>
      ),
    });

    await userEvent.click(screen.getByRole("button", { name: "Row action" }));

    expect(screen.queryByText("Pending")).not.toBeInTheDocument();
  });

  it("collapses expanded mobile rows when rows are replaced", async () => {
    setWindowWidth(480);

    const { rerender } = render(
      <Table rows={MOBILE_ROWS} columns={MOBILE_COLUMNS} emptyState={EMPTY_STATE} />,
    );

    await userEvent.click(screen.getByRole("button", { name: "Expand row details" }));
    expect(screen.getByText("Pending")).toBeInTheDocument();

    rerender(
      <Table
        rows={[{ id: 99, name: "New row", status: "Done", owner: "Bob" }]}
        columns={MOBILE_COLUMNS}
        emptyState={EMPTY_STATE}
      />,
    );

    expect(screen.queryByText("Pending")).not.toBeInTheDocument();
    expect(screen.queryByText("Done")).not.toBeInTheDocument();
  });

  describe("with disabled rows", () => {
    const DISABLED_ROWS = [
      { id: 1, name: "Enabled one", status: "Done", owner: "Ada" },
      { id: 2, name: "Disabled", status: "Cloning", owner: "Bob" },
      { id: 3, name: "Enabled two", status: "Done", owner: "Eve" },
    ];
    const isRowDisabled = (row: { id: unknown }): boolean => row.id === 2;
    const renderDisabledRows = (props: Partial<React.ComponentProps<typeof Table>> = {}) =>
      renderTable({
        rows: DISABLED_ROWS,
        columns: MOBILE_COLUMNS,
        selectable: true,
        isRowDisabled,
        ...props,
      });
    const getRowCheckbox = (id: number): HTMLElement =>
      screen.getByRole("checkbox", { name: DISABLED_ROWS[id - 1].name });

    it("does not call onRowClick or onHoveredRowChange for a disabled row", async () => {
      const onRowClick = jest.fn();
      const onHoveredRowChange = jest.fn();
      renderDisabledRows({ onRowClick, onHoveredRowChange });

      await userEvent.click(screen.getByText("Disabled"));
      expect(onRowClick).not.toHaveBeenCalled();
      expect(onHoveredRowChange).not.toHaveBeenCalledWith(DISABLED_ROWS[1]);

      await userEvent.click(screen.getByText("Enabled one"));
      expect(onRowClick).toHaveBeenCalledWith(DISABLED_ROWS[0]);
    });

    it("renders a disabled, labelled checkbox and the disabled-row class", () => {
      renderDisabledRows();

      expect(getRowCheckbox(2)).toBeDisabled();
      expect(getRowCheckbox(1)).toBeEnabled();
      expect(screen.getByText("Disabled").closest("tr")).toHaveClass("disabled-row");
    });

    it("select-all only selects enabled rows", async () => {
      const onRowSelect = jest.fn();
      renderDisabledRows({ onRowSelect });

      await userEvent.click(screen.getByRole("checkbox", { name: "Select all rows" }));

      expect(onRowSelect).toHaveBeenCalledWith([1, 3]);
      expect(getRowCheckbox(1)).toBeChecked();
      expect(getRowCheckbox(3)).toBeChecked();
      expect(getRowCheckbox(2)).not.toBeChecked();
      expect(screen.getByText("Name").closest("tr")).toHaveClass("selected");
    });

    it("marks the header fully selected once every enabled row is selected", async () => {
      renderDisabledRows();

      await userEvent.click(getRowCheckbox(1));
      await userEvent.click(getRowCheckbox(3));

      const selectAll = screen.getByRole("checkbox", { name: "Select all rows" });
      expect(selectAll).toBeChecked();
      expect(screen.queryByTestId("is-partially-selected")).not.toBeInTheDocument();
    });

    it("unselects a selected row that becomes disabled and reports it", async () => {
      const onRowSelect = jest.fn();
      const props = {
        rows: DISABLED_ROWS,
        columns: MOBILE_COLUMNS,
        emptyState: EMPTY_STATE,
        selectable: true,
        onRowSelect,
      };
      const { rerender } = render(<Table {...props} />);

      await userEvent.click(getRowCheckbox(2));
      onRowSelect.mockClear();
      rerender(<Table {...props} isRowDisabled={isRowDisabled} />);

      expect(onRowSelect).toHaveBeenCalledTimes(1);
      expect(onRowSelect).toHaveBeenCalledWith([2]);

      const selectAll = screen.getByRole("checkbox", { name: "Select all rows" });
      expect(selectAll).not.toBeChecked();
      expect(getRowCheckbox(2)).not.toBeChecked();

      onRowSelect.mockClear();
      await userEvent.click(selectAll);

      expect(onRowSelect).toHaveBeenCalledWith([1, 3]);
      expect(getRowCheckbox(1)).toBeChecked();
      expect(getRowCheckbox(3)).toBeChecked();

      rerender(<Table {...props} />);
      expect(getRowCheckbox(2)).not.toBeChecked();
    });

    it("selectRowsById ignores disabled ids", () => {
      const ref = React.createRef<TableHandlers>();
      render(
        <Table
          ref={ref}
          rows={DISABLED_ROWS}
          columns={MOBILE_COLUMNS}
          emptyState={EMPTY_STATE}
          selectable
          isRowDisabled={isRowDisabled}
        />,
      );

      act(() => ref.current?.selectRowsById([1, 2]));

      expect(getRowCheckbox(1)).toBeChecked();
      expect(getRowCheckbox(2)).not.toBeChecked();
    });

    describe("on mobile", () => {
      beforeEach(() => setWindowWidth(480));

      it("disables the checkbox and blocks hover but still expands the row", async () => {
        const onHoveredRowChange = jest.fn();
        const onRowSelect = jest.fn();
        renderDisabledRows({ onHoveredRowChange, onRowSelect });

        const checkbox = getRowCheckbox(2);
        expect(checkbox).toBeDisabled();
        expect(checkbox.closest("tr")).toHaveClass("disabled-row");

        await userEvent.click(checkbox);
        expect(onRowSelect).not.toHaveBeenCalled();

        await userEvent.hover(screen.getByText("Disabled"));
        expect(onHoveredRowChange).not.toHaveBeenCalledWith(DISABLED_ROWS[1]);

        const [, disabledToggle] = screen.getAllByRole("button", { name: "Expand row details" });
        expect(disabledToggle).toBeEnabled();
        await userEvent.click(disabledToggle);
        expect(screen.getByText("Cloning")).toBeInTheDocument();
      });

      it("select-all only selects enabled rows", async () => {
        const onRowSelect = jest.fn();
        renderDisabledRows({ onRowSelect });

        await userEvent.click(screen.getByRole("checkbox", { name: "Select all rows" }));

        expect(onRowSelect).toHaveBeenCalledWith([1, 3]);
        expect(getRowCheckbox(2)).not.toBeChecked();
      });
    });
  });
});
