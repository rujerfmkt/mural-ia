import { CheckoutClient } from './CheckoutClient';

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined };
}) {
  const txId = typeof searchParams.txId === 'string' ? searchParams.txId : undefined;

  return <CheckoutClient initialTxId={txId} />;
}
