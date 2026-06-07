'use strict';
 
const {Model} = require('sequelize')
module.exports = (sequelize,DataTypes)=>{
  class users extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      //define association here
      this.belongsTo(models.usertypes,{foreignKey:'user_type',targetKey:'title'})
      this.hasMany(models.StudentRecords,{foreignKey:'my_parent_id',as:'wards'})
      this.hasMany(models.sections,{foreignKey:"teacher_id",as:"teacher"})
      this.hasMany(models.section_has_subjects,{foreignKey:'teacher_id',as:"teacher_subjects"})
      this.hasMany(models.userAttachments,{foreignKey:'user_id'})
      this.hasOne(models.user_preferences,{foreignKey:'user_id'})
      this.hasOne(models.StudentRecords,{foreignKey:'user_id',as:'student'})
      this.hasOne(models.school_principal,{foreignKey:'user_id',as:'principal'})
    }
  }
  users.init({
    name: DataTypes.STRING,
    email: DataTypes.STRING,
    username: DataTypes.STRING,
    user_type: DataTypes.STRING,
    dob: DataTypes.STRING,
    gender: DataTypes.STRING,
    photo: DataTypes.STRING,
    phone: DataTypes.STRING,
    phone2: DataTypes.STRING,
    address: DataTypes.STRING,
    password: DataTypes.STRING,
    active: DataTypes.BOOLEAN,
    token: DataTypes.STRING,
    refresh_token:DataTypes.STRING,
    country:DataTypes.STRING,
    state:DataTypes.STRING,
    lga:DataTypes.STRING,
    owner_id:DataTypes.INTEGER,
    alias:DataTypes.STRING,
    last_login:DataTypes.DATE,
    branch_id:DataTypes.INTEGER,    
    public_key: DataTypes.TEXT,
    encrypted_private_key: DataTypes.TEXT,
    private_key_iv:DataTypes.STRING,
    private_key_salt:DataTypes.STRING,
  }, {
    sequelize,
    modelName: 'users',
    tableName: "users"

  });
return users;
}