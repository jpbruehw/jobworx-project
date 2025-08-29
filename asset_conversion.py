import os
import pandas as pd
from sqlalchemy import create_engine

# Convert passed data to bytea data type
def file_to_bytea(folder_path):
    # Create dictionary to store the results
    bytea_data_dict = {}
    # Loop over file to extract data
    for filename in os.listdir(folder_path):
        # Concat the folder path and the file path
        # this is necessary to read the file
        full_file_path = os.path.join(folder_path, filename)
        # Open and read file as binary - 'rb'
        # this lets store the file in the Postgres db
        with open(full_file_path, 'rb') as file:
            bytea_conversion = file.read()
            # Add to dictionary
            bytea_data_dict[filename] = bytea_conversion
    return bytea_data_dict

# Convert profile pictures
profile_pics_path = '[PATH]'
converted_profile_pics = file_to_bytea(profile_pics_path)
# Convert the company logos
logos_path = '[PATH]'
converted_logos = file_to_bytea(logos_path)
# Convert sample resume
resume_path = '[PATH]'
converted_resumes = file_to_bytea(resume_path)

# Set up connection to database
db_connection_str = '[PATH]'
db_connection = create_engine(db_connection_str)

# Import the company seed data for further processing
companies_seed = '[PATH]'
companies_df = pd.read_excel(companies_seed)
# Map 'logo_img' values to corresponding bytea data from converted_logos
companies_df['bytea_logo'] = companies_df['logo_img'].map(converted_logos)
# Drop original logo column
companies_df = companies_df.drop('logo_img', axis=1)

# Import the user seed data for further processing
users_seed = '[PATH]'
users_df = pd.read_excel(users_seed)
# Map 'profile_pic_name' values to corresponding bytea data from converted_profile_pics
users_df['bytea_profile_pic'] = users_df['profile_pic_name'].map(converted_profile_pics)
users_df['bytea_resume'] = users_df['resume_name'].map(converted_resumes)
# Drop unnecessary columns
users_df = users_df.drop(columns=['profile_pic_name', 'resume_name'])
# Ensure columns are in the correct order for upload
desired_column_order = ['username', 'first_name', 'last_name', 'gender', 'bio', 'city', 'state',
                        'password', 'linkedin_url', 'email', 'bytea_profile_pic', 'bytea_resume',
                        'is_admin', 'company']
users_df = users_df[desired_column_order]

# get the seed files for the other tables that don't require any conversion
jobs_seed = '[PATH]'
jobs_df = pd.read_excel(jobs_seed)

experience_seed = '[PATH]'
experience_df = pd.read_excel(experience_seed)

education_seed = '[PATH]'
education_df = pd.read_excel(education_seed)
# Set up connection to database
db_connection_str = '[PATH]'
db_connection = create_engine(db_connection_str)

# ADD SEED DATA TO DATABASE
#-------------------------#

# Specify table name for companies
companies_table_name = 'companies'
# Upload the dataframe to the sql database
companies_df.to_sql(companies_table_name, con=db_connection, index=False, if_exists='append')

# Specify table name for users
users_table_name = 'users'
users_df.to_sql(users_table_name, con=db_connection, index=False, if_exists='append')

# Specify table name for jobs
jobs_table_name = 'jobs'
jobs_df.to_sql(jobs_table_name, con=db_connection, index=False, if_exists='append')

# Specify table name for experience
experience_table_name = 'experience'
experience_df.to_sql(experience_table_name, con=db_connection, index=False, if_exists='append')

# Specify table name for education
education_table_name = 'education'
education_df.to_sql(education_table_name, con=db_connection, index=False, if_exists='append')