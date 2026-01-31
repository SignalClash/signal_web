import { createNetworkConfig } from '@mysten/dapp-kit';
import { getJsonRpcFullnodeUrl } from '@mysten/sui/jsonRpc';

export const { networkConfig } = createNetworkConfig({
	testnet: {
		network: 'testnet',
		url: getJsonRpcFullnodeUrl('testnet'),
	},
});
