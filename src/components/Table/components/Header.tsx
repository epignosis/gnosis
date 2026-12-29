import React, { FC, useEffect, useState } from "react";
import classNames from "classnames";
import Checkbox from "../../FormElements/CheckboxGroup/Checkbox";
import { IconChevronDownSVG, IconChevronUpSVG } from "../../../icons/index";
import { Column } from "../types";
import { ChildrenProps } from "../Table";
import { Actions } from "../constants";
import { getDefaultAccessor } from "../helpers";
import Cell from "./Cell";

const rowClassnames = (
  isSelectAllChecked: boolean,
  allRowsSelected: boolean,
  autohide: boolean,
): string =>
  classNames({
    selected: isSelectAllChecked || allRowsSelected,
    "autohide-cell": autohide,
  });

const sortingIconClassNames = (isDefaultSort: boolean): string =>
  classNames("sorting-icon", {
    "is-default-sort": isDefaultSort,
  });

const Header: FC<ChildrenProps> = ({
  selectable = false,
  autohide = false,
  state,
  dispatch,
  onSortingChanged,
  disabled = false,
  id,
  onRowSelect,
  isRowDisabled,
}) => {
  const { rows, columns, selected, sorting } = state;
  const defaultAccessor = getDefaultAccessor(columns);
  const [columnsSorting, setColumnsSorting] = useState<
    Record<string, { column: string; isDescending: boolean }>
  >({});
  const selectedIds = selected.map((entry) => entry.id);
  const enabledRows = isRowDisabled ? rows.filter((row) => !isRowDisabled(row)) : rows;
  const rowIds = enabledRows.map((row) => row.id);
  const isSelectAllChecked = selected.length > 0;
  const allRowsSelected = rowIds.every((rowId) => selectedIds.includes(rowId));
  const hasSorting = Object.keys(sorting || {}).length > 0;

  useEffect(() => {
    const sortingPerColumn = columns.reduce<
      Record<string, { column: string; isDescending: boolean }>
    >((acc, column) => {
      const isDefault = sorting?.column === column.accessor;
      acc[column.accessor] = {
        column: column.accessor,
        isDescending: isDefault ? sorting?.isDescending ?? false : column.sortOrder === "desc",
      };

      return acc;
    }, {});

    setColumnsSorting(sortingPerColumn);
  }, [sorting]);

  const handleToggleSelectAll = (): void => {
    if (disabled) return;
    const newSelected = isSelectAllChecked ? selected : enabledRows;
    dispatch({ type: Actions.setSelected, payload: isSelectAllChecked ? [] : enabledRows });

    const uniqueRowIds = [...new Set(newSelected.map((row) => row.id))];

    onRowSelect?.(uniqueRowIds.map(Number));
  };

  const handleSortingChange = (accessor: string, sortOrder: Column["sortOrder"]): void => {
    if (disabled) return;
    if (hasSorting) {
      const isDefaultSort = sorting?.column === accessor;
      const isDescendingOrder = sortOrder === "desc";

      setColumnsSorting({
        ...columnsSorting,
        [accessor]: {
          column: accessor,
          isDescending: isDefaultSort ? !sorting.isDescending : isDescendingOrder,
        },
      });

      // When a new column is clicked to sort, apply the default sortOrder in the columns array.
      // When we select the same column (the default sort column) change it's current order to the opposite.
      const newSorting = {
        column: accessor,
        isDescending: isDefaultSort ? !sorting.isDescending : isDescendingOrder,
      };

      dispatch({ type: Actions.sortingChanged, payload: newSorting });
      onSortingChanged && onSortingChanged(newSorting);
    }
  };

  const getAriaSort = (
    accessor: string,
    sortableHeader: boolean,
  ): "ascending" | "descending" | "none" | undefined => {
    if (!hasSorting || !sortableHeader) return undefined;
    if (sorting?.column !== accessor) return "none";

    return sorting.isDescending ? "descending" : "ascending";
  };

  return (
    <thead>
      <tr className={rowClassnames(isSelectAllChecked, allRowsSelected, autohide)}>
        {selectable && (
          <Cell as="td" className="selectable-cell">
            <Checkbox
              id={`select-all-${isSelectAllChecked} - ${allRowsSelected} - ${id}`}
              name="select-all"
              aria-label="Select all rows"
              value="all"
              onChange={handleToggleSelectAll}
              checked={isSelectAllChecked}
              isPartiallySelected={!allRowsSelected}
              disabled={disabled}
            />
          </Cell>
        )}
        {columns.map(
          ({
            accessor,
            cell,
            hidden,
            sortableHeader = true,
            classNames: cellClassNames = [],
            sortOrder,
            headerWidth,
          }) =>
            !hidden && (
              <Cell
                as={cell ? "th" : "td"}
                key={accessor}
                data-testid={`${accessor}-column`}
                maxWidth={headerWidth}
                className={classNames("header-cell", cellClassNames, {
                  hidden: !sortableHeader,
                  "primary-header": accessor === defaultAccessor,
                })}
                aria-sort={getAriaSort(accessor, sortableHeader)}
              >
                {hasSorting && sortableHeader ? (
                  <button
                    type="button"
                    className="sorting-button"
                    disabled={disabled}
                    onClick={(): void => handleSortingChange(accessor, sortOrder)}
                  >
                    <span>{typeof cell === "string" ? cell : cell({ accessor, cell })}</span>
                    <span
                      className={sortingIconClassNames(accessor === sorting?.column)}
                      data-testid={`${accessor}-sorting`}
                      aria-hidden="true"
                    >
                      {columnsSorting[accessor]?.isDescending ? (
                        <IconChevronDownSVG height={20} />
                      ) : (
                        <IconChevronUpSVG height={20} />
                      )}
                    </span>
                  </button>
                ) : (
                  <span>{typeof cell === "string" ? cell : cell({ accessor, cell })}</span>
                )}
              </Cell>
            ),
        )}
      </tr>
    </thead>
  );
};

export default Header;
