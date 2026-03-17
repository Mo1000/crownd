import { get } from "es-toolkit/compat";
import { useFormContext } from "react-hook-form";
import InputFieldDumb, { type InputFieldProps } from "./dumb/InputField";

const InputField = ({
  name,
  valueAsNumber,
  ...inputProps
}: Omit<InputFieldProps, "error"> & { valueAsNumber?: boolean }) => {
  const {
    formState: { errors },
    register,
  } = useFormContext();

  return (
    <InputFieldDumb
      {...register(name, { valueAsNumber })}
      {...inputProps}
      // biome-ignore lint/suspicious/noExplicitAny: es-toolkit get can return any type
      error={get(errors, name) as any}
    />
  );
};

export default InputField;
