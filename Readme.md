Docker cmnd

<!--docker run -d \ --name sqlexpress \ -e ACCEPT_EULA=Y \ -e SA_PASSWORD="Vb@n^Uu_5VztMXT&" \ -p 1433:1433 \ mcr.microsoft.com/mssql/server:2019-latest-->

<!--docker run -e ACCEPT_EULA=Y -e SA_PASSWORD="Vb@n^Uu_5VztMXT&" \
  -p 1433:1433 \
  --name sqlexpress \
  mcr.microsoft.com/mssql/server:2017-latest-->
  
  <!--docker run -e ACCEPT_EULA=Y -e 'SA_PASSWORD=Vb@n^Uu_5VztMXT&' \
    -p 1433:1433 \
    --name sqlexpress \
    mcr.microsoft.com/mssql/server:2017-latest-->
    
  docker run -e ACCEPT_EULA=Y -e SA_PASSWORD=pass@123     -p 1433:1433     --name sqlexpress     mcr.microsoft.com/mssql/server:2017-latest

<!--GPT-->
I will paste one or more JavaScript model files. Each model contains functions like:

ModelName: function(data) {
   this.field = data.field.value
   this.objectField = { id: data.something.value, name: data.somethingelse.value }
}


Your job is to extract the table name (the function name) and list every field it sets.

Then generate output in this exact format so I can paste it directly into Google Sheets:

Each table is one vertical column

First row = table name in lowercase

Following rows = the fields in order

If a field is an object (e.g. {id:..., name:...}) it must be a single multiline cell, like:

maximum:
  id
  item


Do not add extra text or labels

Do not combine tables

Do not guess relationships

Only list fields that appear on the left side of this.* = ...

Example output format:

tablename1
field1
field2
objectField:
  key1
  key2


Produce this format for every model function in the file.

Wait for my model file.
