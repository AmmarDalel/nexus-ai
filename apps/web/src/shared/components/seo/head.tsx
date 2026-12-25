import { Helmet, HelmetData } from 'react-helmet-async';
import { APP_NAME } from '@shared/constants/brand';

type HeadProps = {
  title?: string;
  description?: string;
};

const helmetData = new HelmetData({});

export const Head = ({ title, description = APP_NAME }: HeadProps = {}) => {
  return (
    <Helmet
      helmetData={helmetData}
      title={title ? `${title} · ${APP_NAME}` : undefined}
      defaultTitle={APP_NAME}
    >
      <meta name="description" content={description} />
    </Helmet>
  );
};
