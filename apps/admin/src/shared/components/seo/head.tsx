import { Helmet, HelmetData } from 'react-helmet-async';

type HeadProps = {
  title?: string;
  description?: string;
};

const helmetData = new HelmetData({});

export const Head = ({
  title,
  description = 'Console Nexus AI'
}: HeadProps = {}) => {
  return (
    <Helmet
      helmetData={helmetData}
      title={title ? `${title} · Console Nexus AI` : undefined}
      defaultTitle="Console Nexus AI"
    >
      <meta name="description" content={description} />
    </Helmet>
  );
};
