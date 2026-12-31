export const tauriStore_items = {
  head_picture: "head_picture",
  body_picture: "body_picture",
  background_color: "background_color",
  character_scale_input: "character_scale_input",
  rotation_marker_active: "rotation_marker_active",
  rotation_marker_posX: "rotation_marker_posX",
  rotation_marker_posY: "rotation_marker_posY",
} as const;

export interface TauriStoreValueMap {
  head_picture: string;
  body_picture: string;
  background_color: string;
  character_scale_input: number;
  rotation_marker_active: boolean;
  rotation_marker_posX: number;
  rotation_marker_posY: number;
}

export type TauriStoreKey = keyof TauriStoreValueMap;
