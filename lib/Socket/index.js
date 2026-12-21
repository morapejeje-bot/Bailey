import { DEFAULT_CONNECTION_CONFIG } from '../Defaults/index.js';
import { printBanner } from '../Utils/banner.js';
import { makeCommunitiesSocket } from './communities.js';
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