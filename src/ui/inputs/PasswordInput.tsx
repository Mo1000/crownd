import { get } from "es-toolkit/compat";
import { useFormContext } from "react-hook-form";
import type { InputFieldProps } from "./dumb/InputField";
import PasswordInputDumb from "./dumb/PasswordInput";

interface Props extends Omit<InputFieldProps, "error" | "type"> {
  propsFromParent?: {
    className?: string;
  };
}

const PasswordInput = ({ name, ...inputProps }: Props) => {
  const {
    formState: { errors },
    register,
  } = useFormContext();

  return (
    <PasswordInputDumb
      {...register(name)}
      {...inputProps}
      // biome-ignore lint/suspicious/noExplicitAny: es-toolkit get can return any type
      error={get(errors, name) as any}
    />
  );
};

export default PasswordInput;
