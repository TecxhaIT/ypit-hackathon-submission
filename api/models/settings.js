'use strict';
 

  const {Model} = require('sequelize')
module.exports = (sequelize,DataTypes)=>{
  class Settings extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  Settings.init({
    system_title: DataTypes.STRING,
    system_name: DataTypes.STRING,
    phone: DataTypes.STRING,
    address: DataTypes.STRING,
    system_email: DataTypes.STRING,
    email_host: DataTypes.STRING,
    email_username: DataTypes.STRING,
    email_password: DataTypes.STRING,
    email_port:DataTypes.INTEGER,
    lock_exam: DataTypes.BOOLEAN,
    logo: DataTypes.STRING,
    primary_color:DataTypes.STRING,
    secondary_color:DataTypes.STRING,
    font:DataTypes.STRING,
    system_domain:DataTypes.STRING,
    use_custom_domain:DataTypes.BOOLEAN,
    custom_domain:DataTypes.STRING,
    session_timeout:DataTypes.INTEGER,
    use_smtp:DataTypes.BOOLEAN,
    use_payment_gateway:DataTypes.BOOLEAN,
    owner_id: DataTypes.INTEGER,
    country_name:DataTypes.STRING,
    active:DataTypes.BOOLEAN,

  }, {
    sequelize,
    modelName: 'Settings',
    tableName: "Settings"

  });
return Settings;
}