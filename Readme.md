Docker cmnd

docker run -d \ --name sqlexpress \ -e ACCEPT_EULA=Y \ -e SA_PASSWORD="Vb@n^Uu_5VztMXT&" \ -p 1433:1433 \ mcr.microsoft.com/mssql/server:2019-latest
