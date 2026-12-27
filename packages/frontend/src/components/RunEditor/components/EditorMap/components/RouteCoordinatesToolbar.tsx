import { AnimatePresence } from 'motion/react';
import { useHotkey } from '@tanstack/react-hotkeys';
import { useCallback } from 'react';

import { Icon, RoundButton, Button, Tooltip } from '~/primitives';
import type { RouteCoordinates } from '~/types';

import type { MapState } from '../hooks/useMapState';
import type { ActiveRouteState } from '../hooks/useActiveRoute';
import { useRouteUndoRedo } from '../hooks/useRouteUndoRedo';
import { ToolbarContainer } from './ToolbarContainer';

interface RouteCoordinatesToolbarProps {
  isEditingRouteCoordinates: boolean;
  selectedRoutePoint: string | null;
  activeRouteControlPoints: RouteCoordinates[];
  isLoadingRouteBetweenPoints: boolean;
  disableHotkeys?: boolean;
  setActiveRouteControlPoints: ActiveRouteState['setActiveRouteControlPoints'];
  editRouteActionsRef: MapState['editRouteActionsRef'];
}

export const RouteCoordinatesToolbar = ({
  isEditingRouteCoordinates,
  selectedRoutePoint,
  activeRouteControlPoints,
  isLoadingRouteBetweenPoints,
  disableHotkeys = false,
  setActiveRouteControlPoints,
  editRouteActionsRef,
}: RouteCoordinatesToolbarProps) => {
  const isVisible = isEditingRouteCoordinates && selectedRoutePoint === null;

  const { handleUndo, handleRedo, isUndoDisabled, isRedoDisabled } =
    useRouteUndoRedo({
      initialize: isEditingRouteCoordinates,
      activeRouteControlPoints,
      setActiveRouteControlPoints,
    });

  const onSave = useCallback(() => {
    editRouteActionsRef.current.onSave();
  }, [editRouteActionsRef]);

  const onCancel = useCallback(() => {
    editRouteActionsRef.current.onCancel();
  }, [editRouteActionsRef]);

  const onClear = useCallback(() => {
    setActiveRouteControlPoints([]);
  }, [setActiveRouteControlPoints]);

  useHotkey('Enter', onSave, {
    conflictBehavior: 'allow',
    enabled: isVisible && !disableHotkeys,
  });
  useHotkey('Escape', onCancel, {
    conflictBehavior: 'allow',
    enabled: isVisible && !disableHotkeys,
  });
  useHotkey(
    {
      key: 'Mod+Z',
    },
    handleUndo,
    {
      conflictBehavior: 'allow',
      enabled: isVisible && !isUndoDisabled && !disableHotkeys,
    },
  );
  useHotkey(
    {
      key: 'Mod+Shift+Z',
    },
    handleRedo,
    {
      conflictBehavior: 'allow',
      enabled: isVisible && !isRedoDisabled && !disableHotkeys,
    },
  );

  return (
    <AnimatePresence>
      {isVisible && (
        <Tooltip.Provider>
          <ToolbarContainer className="flex items-center gap-3 p-1.5">
            <div className="flex items-center gap-2">
              <Tooltip label="Undo">
                <RoundButton
                  color="gray"
                  disabled={isUndoDisabled}
                  onClick={handleUndo}
                >
                  <Icon name="undo" className="size-5" />
                </RoundButton>
              </Tooltip>
              <Tooltip label="Redo">
                <RoundButton
                  color="gray"
                  disabled={isRedoDisabled}
                  onClick={handleRedo}
                >
                  <Icon name="undo" className="size-5 rotate-y-180" />
                </RoundButton>
              </Tooltip>
              <Button
                color="gray"
                size="small"
                onClick={onClear}
                disabled={activeRouteControlPoints.length === 0}
              >
                Clear
              </Button>
            </div>
            <div className="flex items-center gap-2">
              <Tooltip label="Save">
                <RoundButton
                  onClick={onSave}
                  color="success"
                  disabled={isLoadingRouteBetweenPoints}
                >
                  <Icon name="checkmark" className="size-5.5" />
                </RoundButton>
              </Tooltip>
              <Tooltip label="Close">
                <RoundButton onClick={onCancel}>
                  <Icon name="close" className="size-5.5" />
                </RoundButton>
              </Tooltip>
            </div>
          </ToolbarContainer>
        </Tooltip.Provider>
      )}
    </AnimatePresence>
  );
};
