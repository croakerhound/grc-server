#!/bin/bash
export API_URL=http://bdoapi:5000/api/v1
service=node
if (($(ps -ef | grep -v grep | grep $service | grep /src/app.js | wc -l) > 0))
then
echo "$service is running!!!" >> /cron_scripts/testlog
#>/dev/null
else
echo "$service not running"  >> /cron_scripts/testlog
#>/dev/null
cd /src/
forever start -a -o /var/log/api-out.log -e /var/log/api-error.log app.js
fi
