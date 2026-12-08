import React, { FC, useEffect, useRef } from "react";
import { SerializedStyles } from "@emotion/react";
import classNames from "classnames";
import { tabNavItem } from "./styles";

type TabsNavItemProps = {
  index: number;
  title: string | JSX.Element;
  isActive: boolean;
  id?: string;
  onSelectTab: (i: number) => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLDivElement>, index: number) => void;
};

const TabsNavItem: FC<TabsNavItemProps> = ({
  index,
  title,
  isActive,
  id,
  onSelectTab,
  onKeyDown,
}) => {
  const tabRef = useRef<HTMLDivElement>(null);

  // Move focus to a tab only when it becomes active (e.g. arrow-key navigation). Running this on
  // every render would pull focus away from inputs inside the tab panel whenever the parent re-renders.
  useEffect(() => {
    if (isActive && index !== 0) {
      tabRef.current?.focus({ preventScroll: true });
    }
  }, [isActive, index]);

  const HtmlClasses = classNames({
    "tab-link": true,
    selected: isActive,
  });

  const onClick = (): void => {
    onSelectTab(index);
  };

  return (
    <div
      css={(theme): SerializedStyles => tabNavItem(theme, { isActive })}
      id={id ?? `tab-${index}`}
      data-testid={id ? `${id}-tab` : `tab-${index}`}
      aria-controls={`content-${index}`}
      aria-selected={isActive}
      tabIndex={isActive ? 0 : -1}
      role="tab"
      className={HtmlClasses}
      onClick={onClick}
      onKeyDown={(e) => onKeyDown(e, index)}
      ref={tabRef}
    >
      {title}
    </div>
  );
};

export default TabsNavItem;
