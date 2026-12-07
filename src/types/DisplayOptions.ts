export type DisplayOptions = {
  dateBox: boolean;
  weatherBox: boolean;
  biomeBar: boolean;
  seasonBar: boolean;
  manualBar?: boolean;
  compact?: boolean;   // Night City v0.3.7: compact strip (per client)
  compactPlaced?: boolean;
  volumeFixed?: boolean;   // v0.3.12: one-time volume repair done on this client   // v0.3.9: compact Simple Calendar placed bottom-right once on this client
};
