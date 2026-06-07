'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class SchoolOwner extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.users,{foreignKey:'user_id'})
      this.hasMany(models.users,{foreignKey:'owner_id',as:"ownerUsers"})
      this.hasMany(models.billingHistory,{foreignKey:"owner_id"})
      this.hasOne(models.Subscriptions,{foreignKey:'owner_id'})
      this.hasMany(models.Branch,{foreignKey:'owner_id'})
      this.hasMany(models.schools,{foreignKey:'owner_id'})
      this.hasOne(models.Settings,{foreignKey:'owner_id'})
    }
  }
  SchoolOwner.init({
    user_id:DataTypes.INTEGER,
  }, {
    sequelize,
    modelName: 'SchoolOwner',
    tableName: "SchoolOwners"

  });
  return SchoolOwner;
};