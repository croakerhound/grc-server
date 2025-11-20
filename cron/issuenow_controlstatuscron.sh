#!/bin/bash
export API_URL=http://bdoapi:5000/api/v1
cd /src/
/usr/local/bin/node issuenow_controlstatuscron.js
