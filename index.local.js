'use strict'
const app = require('./index')
const PORT = global.gConfig.node_port;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}.`);
});