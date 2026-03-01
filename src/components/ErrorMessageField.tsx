// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function ErrorMessageField(props: {
  error?: {
    message?: string;
  };
}) {
  const { error } = props;
  return (
    <>
      {error && (
        <div className='mt-2 text-sm font-semibold text-red-400  xl:text-base xl:font-normal'>
          {error?.message ? error?.message : "Ce champs est requis"}
        </div>
      )}
    </>
  );
}
