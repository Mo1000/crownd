import { get } from "es-toolkit/compat";
import type { ReactNode } from "react";
import { useFormContext } from "react-hook-form";
import SelectFieldDumb, { type SelectFieldProps } from "./dumb/SelectField";

const SelectField = ({
  name,
  children,
  ...inputProps
}: Omit<SelectFieldProps, "error"> & { children: ReactNode }) => {
  const {
    formState: { errors },
    register,
  } = useFormContext();

  return (
    <SelectFieldDumb
      {...register(name)}
      {...inputProps}
      // biome-ignore lint/suspicious/noExplicitAny: es-toolkit get can return any type
      error={get(errors, name) as any}
    >
      {children}
    </SelectFieldDumb>
  );
};

export default SelectField;
