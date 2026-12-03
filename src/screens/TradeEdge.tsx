import React, { useEffect } from 'react';
import { View } from 'react-native';
import { useApp } from '../store';
import Checklist from './Checklist';

// "Trade Edge": now only the Trade Checklist (before the trade). Performance stats live inside the Paper Trade page.
// Tab 9 is this page. The old Checklist slot (tab 11) still forwards here.
export type EdgeView = 'checklist';
export function openEdge(_v?: EdgeView) { /* kept so older callers still work; there is only one view now */ }

export const GoEdgeChecklist = function GoEdgeChecklist() {
  const { tab, setTab } = useApp();
  useEffect(() => { if (tab === 11) { setTab(9); } }, [tab]);
  return null;
};

export default function TradeEdge() {
  return (
    <View style={{ flex: 1 }}>
      <Checklist />
    </View>
  );
}
