import { LoginMethod } from "@app/hooks/api/admin/types";

import { ProviderButton } from "./ProviderButton";

type Props = {
  isLastUsed: boolean;
  onClick: () => void;
};

export const AuthentikLoginButton = ({ isLastUsed, onClick }: Props) => (
  <ProviderButton
    provider={LoginMethod.AUTHENTIK}
    label="Continue with Authentik"
    ariaLabel="Continue with Authentik"
    badge={isLastUsed ? "Last used" : undefined}
    onClick={onClick}
  />
);
