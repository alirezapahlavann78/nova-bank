import React from "react";
import type { TextInput } from "react-native";
import { Input } from "./nova";
import type { GlassInputProps } from "./Glass.types";

export const GlassInput: React.ForwardRefExoticComponent<React.PropsWithoutRef<GlassInputProps> & React.RefAttributes<React.ComponentRef<typeof TextInput>>> = React.forwardRef<React.ComponentRef<typeof TextInput>, GlassInputProps>(function GlassInput(
  props,
  ref,
) {
  return <Input ref={ref} {...props} />;
});
