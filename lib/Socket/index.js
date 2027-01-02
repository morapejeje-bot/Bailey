import { DEFAULT_CONNECTION_CONFIG } from '../Defaults';
import { printBanner } from '../Utils/banner';
import { makeCommunitiesSocket } from './communities';
printBanner();
// export the last socket layer
const makeWASocket = (config) => {
    const newConfig = {
        ...DEFAULT_CONNECTION_CONFIG,
        ...config
    };
    return makeCommunitiesSocket(newConfig);
};
export default makeWASocket;
//# sourceMappingURL=index.js.map