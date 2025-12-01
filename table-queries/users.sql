-- bdogrc.dbo.Users definition

-- Drop table

-- DROP TABLE bdogrc.dbo.Users;

CREATE TABLE bdogrc.dbo.Users (
	id int IDENTITY(1,1) NOT NULL,
	username varchar(200) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
	password varchar(500) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
	firstname varchar(200) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
	lastname varchar(200) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
	email varchar(300) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
	[role] varchar(100) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
	active bit NOT NULL,
	admin bit NOT NULL,
	superuser bit NOT NULL,
	organisation_id int NULL,
	failedlogin int NOT NULL,
	currentfailedlogin int NOT NULL,
	lastlogintime varchar(8) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
	lastattempttime varchar(8) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
	loginip varchar(100) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
	useragent varchar(500) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
	settings varchar(MAX) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
	profile_pic varchar(500) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
	profile_pic_originalfilename varchar(500) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
	adminlibraryaccess bit NOT NULL,
	fileuploaded_mobile bit NOT NULL,
	CONSTRAINT PK__Users__3213E83F2C553914 PRIMARY KEY (id),
	CONSTRAINT UQ__Users__F3DBC572D20C1484 UNIQUE (username)
);
