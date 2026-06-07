'use strict';
 
  const {Model} = require('sequelize')
module.exports = (sequelize,DataTypes)=>{
  class skills extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.skill_type,{foreignKey:'skill_type_id'})
    }
  }
  skills.init({
    school_id: DataTypes.INTEGER,
    name: DataTypes.STRING,
    skill_type_id: DataTypes.INTEGER,
    owner_id:DataTypes.INTEGER,
  }, {
    sequelize,
    modelName: 'skills',
    tableName: "skills"

  });
return skills;
}