import { Spinner } from '../ui';

const Loading = () => {
  return (
    <div
      className="grid h-full min-h-[50vh] w-full place-items-center"
      aria-busy="true"
    >
      <Spinner className="size-6 text-primary" />
    </div>
  );
};

export default Loading;
