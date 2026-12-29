/* eslint-disable no-console */
import React, { MouseEvent, useRef, useState } from "react";
import { StoryFn } from "@storybook/react";
import { IconEmptyStateSVG } from "../../icons/";
import Text from "../Text/Text";
import Button from "../Button/Button";
import Table, { Props } from "./Table";
import { Row, Sorting, TableHandlers } from "./types";

const emptyState = {
  title: "No results found with these criteria",
  info: "Please try again or",
  callbackInfo: "Restore to default",
  icon: IconEmptyStateSVG,
  callbackFn: () => window.alert("Hello"),
};

const rows = [];
for (let i = 0; i < 10; i++) {
  rows.push({
    id: i,
    description: "Test",
    name: "Test",
    category: "Test",
    code: "Test",
    date: "27/05/1997",
  });
}

const mobilePrimaryOnlyRows = [
  {
    id: 1,
    name: "Primary value only",
  },
  {
    id: 2,
    name: "Second primary value",
  },
];

export default {
  component: Table,
  title: "Components/Table",
  parameters: {
    controls: { hideNoControlsWarning: true },
  },
  args: {
    columns: [
      {
        accessor: "id",
        cell: "Code",
        classNames: ["id"],
        sortOrder: "asc",
      },
      {
        accessor: "description",
        cell: "Description",
        classNames: ["description"],
        sortOrder: "asc",
        sortableHeader: false,
      },
      { accessor: "name", cell: "Name", classNames: ["name"], sortOrder: "asc" },
      {
        accessor: "category",
        cell: "Category",
        classNames: ["category"],
        sortOrder: "asc",
      },
      { accessor: "date", cell: "Date", classNames: ["date"], sortOrder: "desc" },
    ],
    rows,
    emptyState: {
      title: "No results found with these criteria",
      info: "Please try again or",
      icon: IconEmptyStateSVG,
    },
    disabled: false,
  },
};

const Template: StoryFn<Props> = (args) => {
  const [, setSelectedRows] = useState<number[]>([]);
  const { selectable, autohide } = args;
  const showUncheckBtn = selectable && !autohide;
  const tableRef = useRef<TableHandlers>(null);

  const handleClick = (e: MouseEvent<HTMLButtonElement>): void => {
    e.preventDefault();
    if (tableRef.current) {
      tableRef.current?.selectRowsById([1, 2, 5, 6]);
    }
  };

  const handleRowSelect = (rowIds: number[]): void => {
    setSelectedRows((rows) => [...rows, ...rowIds]);
  };

  return (
    <>
      {showUncheckBtn && (
        <Button onClick={handleClick} style={{ marginBottom: "1rem" }}>
          Toggle rows 1, 2, 5, 6
        </Button>
      )}
      <Table {...args} ref={tableRef} onRowSelect={handleRowSelect} />
    </>
  );
};

export const Default = Template.bind({});

export const WithSorting = Template.bind({});

WithSorting.args = {
  sorting: { column: "id", isDescending: false },
  onSortingChanged: (sorting: Sorting) => console.log(sorting),
};

export const WithSortableAndNonSortableHeaders = Template.bind({});

WithSortableAndNonSortableHeaders.args = {
  columns: [
    { accessor: "id", cell: "Code (sortable)", classNames: ["id"], sortOrder: "asc" },
    {
      accessor: "description",
      cell: "Description (not sortable)",
      classNames: ["description"],
      sortableHeader: false,
    },
    { accessor: "name", cell: "Name (sortable)", classNames: ["name"], sortOrder: "asc" },
    {
      accessor: "category",
      cell: "Category (not sortable)",
      classNames: ["category"],
      sortableHeader: false,
    },
    { accessor: "date", cell: "Date (sortable)", classNames: ["date"], sortOrder: "desc" },
  ],
  sorting: { column: "id", isDescending: false },
  onSortingChanged: (sorting: Sorting) => console.log(sorting),
};

export const WithRowSelection = Template.bind({});

WithRowSelection.args = {
  selectable: true,
  onRowSelect: (rowIds: number[]) => console.log(rowIds),
  onRowClick: (row: Row) => console.log(row),
};

export const WithAutoHideRowSelection = Template.bind({});

WithAutoHideRowSelection.args = {
  selectable: true,
  autohide: true,
  onRowSelect: (rowIds: number[]) => console.log(rowIds),
  onRowClick: (row: Row) => console.log(row),
};

export const WithDisabledRows = Template.bind({});

WithDisabledRows.args = {
  selectable: true,
  isRowDisabled: (row: Row) => [2, 5].includes(Number(row.id)),
  onRowClick: (row: Row) => console.log(row),
  onHoveredRowChange: (row: Row | null) => console.log(row),
};

// Select some rows, then disable rows 1 and 3: they get unselected and the parent is told.
export const WithRowsDisabledAfterSelection: StoryFn<Props> = (args) => {
  const [isDisabling, setIsDisabling] = useState(false);
  // Mirrors how consumers keep their own selection: onRowSelect reports toggled ids.
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const handleRowSelect = (rowIds: number[]): void => {
    console.log("onRowSelect", rowIds);
    setSelectedIds((current) => {
      const next = new Set(current);
      rowIds.forEach((id) => (next.has(id) ? next.delete(id) : next.add(id)));
      return [...next].sort((a, b) => a - b);
    });
  };

  return (
    <>
      <div style={{ display: "flex", gap: "1rem", alignItems: "center", marginBottom: "1rem" }}>
        <Button onClick={(): void => setIsDisabling((value) => !value)}>
          {isDisabling ? "Enable rows 1 and 3" : "Disable rows 1 and 3"}
        </Button>
        <Text fontSize="sm">Parent selection: {selectedIds.join(", ") || "none"}</Text>
      </div>
      <Table
        {...args}
        selectable
        isRowDisabled={
          isDisabling ? (row: Row): boolean => [1, 3].includes(Number(row.id)) : undefined
        }
        onRowSelect={handleRowSelect}
      />
    </>
  );
};

export const WithOverflowColumns = Template.bind({});

WithOverflowColumns.args = {
  columns: [
    { accessor: "id", cell: "Code", classNames: ["id"], sortOrder: "asc", headerWidth: 100 },
    {
      accessor: "description",
      cell: "Description",
      classNames: ["description"],
      maxWidth: 100,
      sortOrder: "asc",
    },
    {
      accessor: "name",
      cell: "Name",
      classNames: ["name"],
      maxWidth: 100,
      sortOrder: "asc",
    },
    { accessor: "category", cell: "Category", classNames: ["category"], sortOrder: "asc" },
  ],
  rows: [
    {
      id: 271,
      description: <div className="has-overflow">Testing Testing Testing</div>,
      name: "Test",
      category: "Test",
      code: "Test",
    },
    { id: 272, description: "Test", name: "Test", category: "Test", code: "Test" },
    {
      id: 273,
      description: "Test",
      name: (
        <div className="has-overflow">
          Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum is
          simply dummy text of the printing and typesetting industry. Lorem Ipsum is simply dummy
          text of the printing and typesetting industry. Lorem Ipsum is simply dummy text of the
          printing and typesetting industry. Lorem Ipsum is simply dummy text of the printing and
          typesetting industry. Lorem Ipsum is simply dummy text of the printing and typesetting
          industry.
        </div>
      ),
      category: "Test",
      code: "Test",
    },
    { id: 274, description: "Test", name: "Test", category: "Test", code: "Test" },
  ],
};

export const WithNoSecondaryColumns = Template.bind({});

WithNoSecondaryColumns.args = {
  columns: [{ accessor: "name", cell: "Name", classNames: ["name"] }],
  rows: mobilePrimaryOnlyRows,
};

export const WithMobileActions = Template.bind({});

WithMobileActions.args = {
  renderMobileActions: (): JSX.Element => (
    <Button size="sm" variant="ghost">
      Action
    </Button>
  ),
};

WithMobileActions.parameters = {
  viewport: { defaultViewport: "xs" },
  chromatic: { viewports: [320] },
};

export const WithoutData = Template.bind({});

WithoutData.args = {
  rows: [],
  emptyState: {
    ...emptyState,
    hideInfo: true,
    footer: (
      <div className="body">
        <Text fontSize="lg">{emptyState.title}</Text>
        <br />
        <Text fontSize="lg">{emptyState.info}</Text>
        <Button variant="link" className="link-text" onClick={emptyState.callbackFn}>
          <Text fontSize="lg">{emptyState.callbackInfo}</Text>
        </Button>
      </div>
    ),
  },
};
