import { get } from "es-toolkit/compat";
import { useFormContext } from "react-hook-form";
import TextareaDumb, { type TextareaProps } from "./dumb/Textarea";

const Textarea = ({ name, ...inputProps }: Omit<TextareaProps, "error">) => {
  const {
    formState: { errors },
    register,
  } = useFormContext();

  return (
    <TextareaDumb
      {...register(name)}
      {...inputProps}
      // biome-ignore lint/suspicious/noExplicitAny: es-toolkit get can return any type
      error={get(errors, name) as any}
    />
  );
};

export default Textarea;
